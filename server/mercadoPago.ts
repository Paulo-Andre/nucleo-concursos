import { checkoutConfiguration, expectedSeller } from "./checkoutConfiguration";
import { and, eq, sql } from "drizzle-orm";
import { MercadoPagoConfig, Payment, Preference, WebhookSignatureValidator } from "mercadopago";
import { adminAuditLogs, commerceOrders, commerceTransactions } from "../drizzle/schema";
import { getDb } from "./db";
import { approveCommerceOrder, PaymentReviewRequired } from "./commerce";

const PROVIDER = "mercado_pago";

function accessToken() {
  const token = process.env.MERCADO_PAGO_ACCESS_TOKEN?.trim();
  if (!token) throw new Error("A integração de pagamentos ainda não está configurada.");
  return token;
}

function clientConfig() {
  return new MercadoPagoConfig({ accessToken: accessToken(), options: { timeout: 10000 } });
}

export type CheckoutOrigin = {
  origin: string;
  notificationUrl: string;
};

export async function createMercadoPagoCheckout(userId: number, orderId: string, urls: CheckoutOrigin) {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const order = (await db.select().from(commerceOrders).where(eq(commerceOrders.id, orderId)).limit(1))[0];
  if (!order || order.userId !== userId) throw new Error("Pedido não encontrado.");
  if (order.status !== "pending_payment") throw new Error("Este pedido não está disponível para pagamento.");
  if (order.totalCents <= 0) throw new Error("Este pedido não exige pagamento.");
  if (order.expiresAt && order.expiresAt <= new Date()) throw new Error("Este pedido expirou. Selecione o plano novamente.");

  const item = (await db.select().from(commerceTransactions).where(eq(commerceTransactions.orderId, orderId)).limit(1))[0];
  if (!item) throw new Error("Transação do pedido não encontrada.");
  const { seller, origin } = checkoutConfiguration();
  if (urls.origin !== origin || urls.notificationUrl !== origin + "/api/payments/mercado-pago/webhook")
    throw new Error("URL do checkout divergente.");
  const preference = new Preference(clientConfig());
  const result = await preference.create({
    body: {
      items: [{ id: order.planId, title: `Núcleo Concursos — pedido ${order.id}`, quantity: 1, unit_price: order.totalCents / 100, currency_id: "BRL" }],
      external_reference: order.id,
      notification_url: urls.notificationUrl,
      back_urls: { success: `${urls.origin}/?payment=success&order=${encodeURIComponent(order.id)}`, pending: `${urls.origin}/?payment=pending&order=${encodeURIComponent(order.id)}`, failure: `${urls.origin}/?payment=failure&order=${encodeURIComponent(order.id)}` },
      auto_return: "approved",
      expires: true,
      expiration_date_to: (order.expiresAt ?? new Date(Date.now() + 7 * 86400000)).toISOString(),
      statement_descriptor: "NUCLEO CONCURSOS",
      metadata: { order_id: order.id, user_id: userId },
    },
    requestOptions: { idempotencyKey: `checkout-${order.id}` },
  }).catch(() => { throw new Error("Não foi possível abrir o checkout. Tente novamente."); });
  if (seller && String(result.collector_id) !== seller) throw new Error("Vendedor divergente do configurado.");
  const checkoutUrl = seller ? result.init_point : result.sandbox_init_point;
  const checkoutHost = seller ? "www.mercadopago.com.br" : "sandbox.mercadopago.com.br";
  if (!result.id || !checkoutUrl?.startsWith(`https://${checkoutHost}/`))
    throw new Error("O Mercado Pago não retornou uma URL de checkout válida.");

  await db.transaction(async tx => {
    const [current] = await tx.select().from(commerceOrders).where(eq(commerceOrders.id, order.id)).for("update");
    if (current?.status !== "pending_payment" || (current.expiresAt && current.expiresAt <= new Date()))
      throw new Error("Este pedido não está disponível para pagamento.");
    const reference = { provider: PROVIDER, providerReference: String(result.id) };
    await tx.update(commerceOrders).set(reference).where(eq(commerceOrders.id, order.id));
    await tx.update(commerceTransactions).set(reference).where(eq(commerceTransactions.orderId, order.id));
  });
  return { orderId: order.id, preferenceId: String(result.id), checkoutUrl };
}

export type MercadoPagoWebhookInput = {
  xSignature: string | string[] | undefined;
  xRequestId: string | string[] | undefined;
  dataId: string | string[] | undefined;
  topic?: unknown;
  isOfficialSimulation?: boolean;
};

type MercadoPagoWebhookBody = {
  data?: { id?: unknown };
  id?: unknown;
};

function firstString(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    const first = value.find((entry): entry is string => typeof entry === "string");
    return first;
  }
  return undefined;
}

/**
 * O evento "Pagamentos (legacy)" pode enviar o identificador em `id`,
 * enquanto os Webhooks atuais usam `data.id`. Ambos participam da assinatura
 * HMAC e precisam chegar ao validador com o mesmo valor recebido.
 */
export function resolveMercadoPagoNotificationDataId(input: {
  queryDataId: unknown;
  queryId: unknown;
  body: unknown;
}): string | undefined {
  const body = input.body && typeof input.body === "object" ? input.body as MercadoPagoWebhookBody : undefined;
  return firstString(input.queryDataId)
    ?? firstString(input.queryId)
    ?? firstString(body?.data?.id)
    ?? firstString(body?.id);
}

export async function processMercadoPagoWebhook(input: MercadoPagoWebhookInput) {
  const secret = process.env.MERCADO_PAGO_WEBHOOK_SECRET?.trim();
  if (!secret) throw new Error("A assinatura do webhook do Mercado Pago ainda não está configurada.");
  WebhookSignatureValidator.validate({ xSignature: input.xSignature, xRequestId: input.xRequestId, dataId: input.dataId, secret, toleranceSeconds: 300 });
  if (input.topic && input.topic !== "payment") return { action: "ignored" as const };
  const paymentId = Array.isArray(input.dataId) ? input.dataId[0] : input.dataId;
  if (!paymentId || !/^[1-9]\d*$/.test(paymentId) || !Number.isSafeInteger(Number(paymentId))) throw new Error("A notificação não informou o pagamento.");
  // O painel do Mercado Pago testa a URL com o evento assinado, não vivo, de
  // id 123456. Ele comprova a entrega, mas não representa um pagamento ou
  // pedido da plataforma e nunca pode criar matrícula.
  if (input.isOfficialSimulation && paymentId === "123456") return { action: "simulation" as const };

  const payment = await new Payment(clientConfig()).get({ id: Number(paymentId) });
  if (String(payment.id) !== paymentId) throw new Error("Pagamento divergente da notificação.");
  const seller = expectedSeller();
  if (seller && (payment.live_mode !== true || String(payment.collector_id) !== seller))
    throw new Error("Pagamento de outro ambiente ou vendedor.");
  const externalReference = typeof payment.external_reference === "string" ? payment.external_reference : null;
  if (!externalReference) throw new Error("O pagamento não está vinculado a um pedido interno.");
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const order = (await db.select().from(commerceOrders).where(eq(commerceOrders.id, externalReference)).limit(1))[0];
  if (!order || order.id !== externalReference || order.totalCents <= 0) throw new Error("Pedido interno não encontrado.");
  if (Math.round(Number(payment.transaction_amount) * 100) !== order.totalCents || payment.currency_id !== "BRL") throw new Error("O valor ou a moeda do pagamento não confere com o pedido.");

  const paymentStatus = String(payment.status || "");
  const refunded = Math.round((payment.transaction_amount_refunded ?? 0) * 100);
  if (!Number.isSafeInteger(refunded) || refunded < 0 || refunded > order.totalCents) throw new Error("Valor estornado inválido.");
  const reversal = ["refunded", "charged_back"].includes(paymentStatus) || refunded === order.totalCents;
  let reviewReason: string | undefined;
  if (paymentStatus === "approved" && refunded === 0) {
    try {
      const approved = await approveCommerceOrder(order.userId, order.id, PROVIDER, paymentId);
      return { action: "approved" as const, order: approved };
    } catch (error) {
      if (!(error instanceof PaymentReviewRequired)) throw error;
      reviewReason = error.message;
    }
  }
  if (reviewReason || reversal || refunded > 0) {
    return db.transaction(async tx => {
      const [current] = await tx.select().from(commerceOrders).where(eq(commerceOrders.id, order.id)).for("update");
      if (!current || current.provider !== PROVIDER ||
          (current.paidAt && !reviewReason && current.providerReference !== paymentId))
        throw new Error("Estorno divergente do pagamento.");
      if (current.status === "refunded") return { action: "ignored" as const };
      const [transaction] = await tx.select().from(commerceTransactions).where(eq(commerceTransactions.orderId, order.id)).for("update");
      if (!transaction || (!reviewReason && current.status === "paid" && transaction.providerReference !== paymentId))
        throw new Error("Transação divergente do pagamento.");
      // A matrícula pode somar concessões manuais e renovações. A equipe decide o ajuste de acesso.
      const action = reviewReason ? "CONCILIACAO_MERCADO_PAGO" : reversal ? "ESTORNO_MERCADO_PAGO" : "ESTORNO_PARCIAL_MERCADO_PAGO";
      const reason = reviewReason ?? `Estorno informado em centavos ${refunded}.`;
      const detail = `Pedido ${order.id}, pagamento ${paymentId}, estado ${paymentStatus}. ${reason} Conferir acesso e conciliação.`;
      if (!reversal) {
        const [prior] = await tx.select({id:adminAuditLogs.id}).from(adminAuditLogs).where(and(
          eq(adminAuditLogs.affectedUserId, order.userId), eq(adminAuditLogs.action, action), eq(adminAuditLogs.detail, detail)
        )).limit(1);
        if (prior) return { action: "ignored" as const };
      } else {
        await tx.update(commerceOrders).set({status:"refunded",providerReference:paymentId}).where(eq(commerceOrders.id, order.id));
        await tx.update(commerceTransactions).set({status:"refunded",providerReference:paymentId,processedAt:new Date()})
          .where(eq(commerceTransactions.id, transaction.id));
      }
      await tx.insert(adminAuditLogs).values({actorUserId:order.userId,affectedUserId:order.userId,action,detail});
      return { action: reversal ? "refunded" as const : "review" as const };
    });
  }
  if (["rejected", "cancelled"].includes(paymentStatus) && order.status === "pending_payment") {
    const status = paymentStatus === "cancelled" ? "cancelled" : "rejected";
    return db.transaction(async tx => {
      // Mesma ordem de bloqueio da aprovação. Uma recusa atrasada não pode desfazer o pagamento.
      await tx.execute(sql`SELECT ${commerceOrders.id} FROM ${commerceOrders} WHERE ${commerceOrders.id} = ${order.id} FOR UPDATE`);
      const [current] = await tx.select().from(commerceOrders).where(eq(commerceOrders.id, order.id));
      if (current?.status !== "pending_payment") return { action: "ignored" as const };
      const [prior] = await tx.select().from(commerceTransactions).where(eq(commerceTransactions.orderId, order.id)).limit(1);
      if (!prior) throw new Error("Transação não encontrada.");
      if (prior.provider === PROVIDER && prior.providerReference === paymentId && prior.status === status) {
        return { action: "ignored" as const };
      }
      await tx.update(commerceTransactions).set({ provider: PROVIDER, providerReference: paymentId, status, processedAt: new Date() })
        .where(eq(commerceTransactions.orderId, order.id));
      await tx.insert(adminAuditLogs).values({actorUserId:order.userId,affectedUserId:order.userId,
        action:"ATUALIZACAO_DE_PAGAMENTO_MERCADO_PAGO",detail:`Pagamento ${paymentId} informado como ${paymentStatus} para o pedido ${order.id}.`});
      return { action: "recorded" as const, status: paymentStatus };
    });
  }
  return { action: "pending" as const, status: paymentStatus || "unknown" };
}
