import { createHmac } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { Payment, Preference } from "mercadopago";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  commerceOrders,
  commerceTransactions,
  commerceOrderItems,
  commerceCoupons,
  courseEnrollments,
  courses,
} from "../drizzle/schema";
import { createLocalUser, deleteManagedUser, getDb } from "./db";
import {
  approveCommerceOrder,
  cancelCommerceOrder,
  createCommerceCoupon,
  createCommerceOrder,
  listManagedCommerceOrders,
  listUserCommerceAccesses,
} from "./commerce";
import { createMercadoPagoCheckout, processMercadoPagoWebhook } from "./mercadoPago";
import { sendPurchaseConfirmation } from "./email";

vi.mock("./email", () => ({ sendPurchaseConfirmation: vi.fn().mockResolvedValue(undefined) }));

const origin = "https://commerce.example.invalid";
const urls = { origin, notificationUrl: origin + "/api/payments/mercado-pago/webhook" };
const day = 86400000;
function webhook(id = "456789") {
  const ts = Math.floor(Date.now() / 1000);
  const digest = createHmac("sha256", process.env.MERCADO_PAGO_WEBHOOK_SECRET!)
    .update(`id:${id};request-id:qa;ts:${ts};`)
    .digest("hex");
  return processMercadoPagoWebhook({
    topic: "payment",
    dataId: id,
    xRequestId: "qa",
    xSignature: `ts=${ts},v1=${digest}`,
  });
}

describe.skipIf(!process.env.DATABASE_URL?.split("?")[0].endsWith("/nucleo_qa"))("checkout e conciliação sem rede", () => {
  let db: NonNullable<Awaited<ReturnType<typeof getDb>>>;
  let user: number, courseId: string, code: string;
  let originalCommerce: { priceCents: number; promotionalPriceCents: number | null; accessDurationDays: number | null; isStorePublished: boolean; salesEnabled: boolean };
  beforeEach(async () => {
    vi.stubEnv("MERCADO_PAGO_ACCESS_TOKEN", "TEST-isolated");
    vi.stubEnv("MERCADO_PAGO_WEBHOOK_SECRET", "isolated-only");
    vi.stubEnv("PUBLIC_APP_URL", origin);
    db = (await getDb())!;
    const [course] = await db.select().from(courses).where(eq(courses.isActive, true)).limit(1);
    courseId = course.id;
    originalCommerce = { priceCents: course.priceCents, promotionalPriceCents: course.promotionalPriceCents, accessDurationDays: course.accessDurationDays, isStorePublished: course.isStorePublished, salesEnabled: course.salesEnabled };
    await db.update(courses).set({ priceCents: 19900, promotionalPriceCents: null, accessDurationDays: 30, isStorePublished: true, salesEnabled: true }).where(eq(courses.id, courseId));
    code = "QA-" + crypto.randomUUID().slice(0, 12).toUpperCase();
    user = (await createLocalUser({ name: "QA", username: code, email: code + "@example.invalid", cpf: null, passwordHash: "unused" })).id;
  });
  afterEach(async () => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
    vi.unstubAllEnvs();
    const ids = (await db.select().from(commerceOrders).where(eq(commerceOrders.userId, user))).map(o => o.id);
    if (ids.length) {
      await db.delete(commerceTransactions).where(inArray(commerceTransactions.orderId, ids));
      await db.delete(commerceOrderItems).where(inArray(commerceOrderItems.orderId, ids));
      await db.delete(commerceOrders).where(inArray(commerceOrders.id, ids));
    }
    await db.delete(courseEnrollments).where(eq(courseEnrollments.userId, user));
    await db.delete(commerceCoupons).where(eq(commerceCoupons.code, code));
    await db.update(courses).set(originalCommerce).where(eq(courses.id, courseId));
    await deleteManagedUser(user);
  });
  function preference() {
    return vi
      .spyOn(Preference.prototype, "create")
      .mockResolvedValue({
        id: "pref-qa",
        sandbox_init_point: "https://sandbox.mercadopago.com.br/checkout",
      } as Awaited<ReturnType<Preference["create"]>>);
  }
  it("restringe titular, origem e prazo da preferência de curso", async () => {
    const order = await createCommerceOrder(user, courseId);
    const expiresAt = new Date(Math.floor(Date.now() / 1000) * 1000 + day);
    await db.update(commerceOrders).set({ expiresAt }).where(eq(commerceOrders.id, order.id));
    const create = preference();
    await expect(createMercadoPagoCheckout(user + 1, order.id, urls)).rejects.toThrow(/encontrado/);
    vi.stubEnv("MERCADO_PAGO_WEBHOOK_SECRET", "");
    await expect(createMercadoPagoCheckout(user, order.id, urls)).rejects.toThrow();
    vi.stubEnv("MERCADO_PAGO_WEBHOOK_SECRET", "isolated-only");
    await expect(
      createMercadoPagoCheckout(user, order.id, { ...urls, origin: "https://wrong.invalid" })
    ).rejects.toThrow();
    expect(create).not.toHaveBeenCalled();
    await createMercadoPagoCheckout(user, order.id, urls);
    expect(create.mock.calls[0][0]).toMatchObject({
      body: {
        expiration_date_to: expiresAt.toISOString(),
        external_reference: order.id,
        items: [{ unit_price: 199, currency_id: "BRL" }],
      },
      requestOptions: { idempotencyKey: "checkout-" + order.id },
    });
  });
  it("bloqueia aprovação vencida e cancelada", async () => {
    const order = await createCommerceOrder(user, courseId);
    await db
      .update(commerceOrders)
      .set({ expiresAt: new Date(Date.now() - day) })
      .where(eq(commerceOrders.id, order.id));
    await expect(approveCommerceOrder(user, order.id)).rejects.toThrow(/expirou/);
    expect((await listManagedCommerceOrders("expired")).some(o => o.id === order.id)).toBe(true);
    expect((await listManagedCommerceOrders("pending_payment")).some(o => o.id === order.id)).toBe(false);
    const other = await createCommerceOrder(user, courseId);
    await cancelCommerceOrder(user, other.id);
    await expect(approveCommerceOrder(user, other.id)).rejects.toThrow();
    expect(await listUserCommerceAccesses(user)).toHaveLength(0);
  });
  it("reserva o último cupom sob concorrência e libera no cancelamento", async () => {
    await createCommerceCoupon(user, {
      code,
      discountType: "fixed_amount",
      discountValue: 150,
      maxRedemptions: 1,
      isActive: true,
    });
    const results = await Promise.allSettled([
      createCommerceOrder(user, courseId, code),
      createCommerceOrder(user, courseId, code),
    ]);
    const wins = results.filter(r => r.status === "fulfilled");
    expect(wins).toHaveLength(1);
    const order = wins[0].value;
    expect(order.totalCents).toBe(19750);
    await cancelCommerceOrder(user, order.id);
    const next = await createCommerceOrder(user, courseId, code);
    await approveCommerceOrder(user, next.id);
    await expect(createCommerceOrder(user, courseId, code)).rejects.toThrow(/cupom/);
  });
  it("impede pedidos pagos sem vendedor e confere ambiente e titular do pagamento", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("MERCADO_PAGO_COLLECTOR_ID", "");
    const order = await createCommerceOrder(user, courseId);
    const create = preference();
    await expect(createMercadoPagoCheckout(user, order.id, urls)).rejects.toThrow(/vendedor/i);
    vi.stubEnv("MERCADO_PAGO_COLLECTOR_ID", "321");
    await expect(createMercadoPagoCheckout(user, order.id, urls)).rejects.toThrow(/Vendedor/);
    create.mockResolvedValue({
      collector_id: 321,
      id: "qa",
      init_point: "https://www.mercadopago.com.br/checkout",
    } as Awaited<ReturnType<Preference["create"]>>);
    await createMercadoPagoCheckout(user, order.id, urls);
    const get = vi.spyOn(Payment.prototype, "get");
    for (const [live_mode, collector_id] of [
      [false, 321],
      [true, 999],
      [true, 321],
    ] as const) {
      get.mockResolvedValueOnce({
        id: 456789,
        external_reference: order.id,
        transaction_amount: 199,
        currency_id: "BRL",
        status: "approved",
        live_mode,
        collector_id,
      } as Awaited<ReturnType<Payment["get"]>>);
      if (!live_mode || collector_id !== 321) await expect(webhook()).rejects.toThrow(/ambiente ou vendedor/);
      else expect((await webhook()).action).toBe("approved");
    }
    expect(sendPurchaseConfirmation).toHaveBeenCalledTimes(1);
  });
  it("soma renovações concorrentes e usa a vigência efetiva na confirmação", async () => {
    const orders = await Promise.all([createCommerceOrder(user, courseId), createCommerceOrder(user, courseId)]);
    await Promise.all(orders.map(o => approveCommerceOrder(user, o.id)));
    const [access] = await listUserCommerceAccesses(user);
    expect(+access.expiresAt - +access.startAt).toBe(60 * day);
    expect(
      Math.abs(
        Math.max(...vi.mocked(sendPurchaseConfirmation).mock.calls.map(([mail]) => +mail.accessExpiresAt!)) -
          +access.expiresAt
      )
    ).toBeLessThan(1000);
  });
  it("rejeita campanha vencida e limita a validade do desconto", async () => {
    await createCommerceCoupon(user, {
      code,
      discountType: "percentage",
      discountValue: 25,
      endsAt: new Date(Date.now() - day),
      isActive: true,
    });
    await expect(createCommerceOrder(user, courseId, code)).rejects.toThrow(/cupom/);
    const endsAt = new Date(Math.floor(Date.now() / 1000) * 1000 + day);
    await db.update(commerceCoupons).set({ endsAt }).where(eq(commerceCoupons.code, code));
    expect(await createCommerceOrder(user, courseId, code)).toMatchObject({ totalCents: 14925, expiresAt: endsAt });
  });
  it("calcula cupom sobre o preço promocional vigente e matricula apenas após aprovação", async () => {
    await db.update(courses).set({ promotionalPriceCents: 14900 }).where(eq(courses.id, courseId));
    await createCommerceCoupon(user, { code, discountType: "percentage", discountValue: 10, isActive: true });
    const order = await createCommerceOrder(user, courseId, code);
    expect(order).toMatchObject({ subtotalCents: 14900, discountCents: 1490, totalCents: 13410, status: "pending_payment" });
    expect(await listUserCommerceAccesses(user)).toHaveLength(0);
    await approveCommerceOrder(user, order.id);
    expect(await listUserCommerceAccesses(user)).toHaveLength(1);
  });
  it("libera automaticamente um curso gratuito publicado sem passar pelo provedor", async () => {
    await db.update(courses).set({ priceCents: 0, promotionalPriceCents: null }).where(eq(courses.id, courseId));
    const concurrent = await Promise.allSettled([createCommerceOrder(user, courseId), createCommerceOrder(user, courseId)]);
    const wins = concurrent.filter((result): result is PromiseFulfilledResult<Awaited<ReturnType<typeof createCommerceOrder>>> => result.status === "fulfilled");
    expect(wins).toHaveLength(1);
    const order = wins[0].value;
    expect(order).toMatchObject({ totalCents: 0, status: "paid", provider: "course_free_or_coupon" });
    expect(await listUserCommerceAccesses(user)).toHaveLength(1);
    await expect(createCommerceOrder(user, courseId)).rejects.toThrow(/já possui acesso ativo/);
  });
  it("encaminha pagamento tardio à auditoria apenas uma vez sem liberar acesso", async () => {
    const order = await createCommerceOrder(user, courseId);
    preference();
    await createMercadoPagoCheckout(user, order.id, urls);
    await cancelCommerceOrder(user, order.id);
    vi.spyOn(Payment.prototype, "get").mockResolvedValue({
      id: 456789, external_reference: order.id, status: "approved", currency_id: "BRL", transaction_amount: 199,
    } as Awaited<ReturnType<Payment["get"]>>);
    expect((await Promise.all([webhook(), webhook()])).map(r => r.action).sort()).toEqual(["ignored", "review"]);
    expect(await listUserCommerceAccesses(user)).toHaveLength(0);
    expect(sendPurchaseConfirmation).not.toHaveBeenCalled();
  });
  it.each(["refunded", "charged_back"])("concilia %s sem apagar matrícula anterior", async status => {
    const prior = await createCommerceOrder(user, courseId);
    await approveCommerceOrder(user, prior.id);
    const [first] = await listUserCommerceAccesses(user);
    const order = await createCommerceOrder(user, courseId);
    preference();
    await createMercadoPagoCheckout(user, order.id, urls);
    const paid = {
      id: 456789,
      external_reference: order.id,
      status: "approved",
      currency_id: "BRL",
      transaction_amount: 199,
      live_mode: false,
    };
    const payment = (changes = {}) => ({ ...paid, ...changes }) as Awaited<ReturnType<Payment["get"]>>;
    const get = vi.spyOn(Payment.prototype, "get").mockResolvedValue(payment());
    for (const bad of [
      { currency_id: "USD" },
      { transaction_amount: 198 },
      { id: 999 },
      { external_reference: "unknown" },
    ]) {
      get.mockResolvedValueOnce(payment(bad));
      await expect(webhook()).rejects.toThrow();
    }
    await Promise.all([webhook(), webhook()]);
    expect(sendPurchaseConfirmation).toHaveBeenCalledTimes(2);
    const [renewed] = await listUserCommerceAccesses(user);
    expect(+renewed.expiresAt - +first.expiresAt).toBe(30 * day);
    get.mockResolvedValueOnce(payment({ transaction_amount_refunded: 10 }));
    expect((await webhook()).action).toBe("review");
    get.mockResolvedValueOnce(payment({ status, id: 456780 }));
    await expect(webhook("456780")).rejects.toThrow();
    get.mockResolvedValue(payment({ status }));
    expect((await Promise.all([webhook(), webhook()])).map(r => r.action).sort()).toEqual(["ignored", "refunded"]);
    expect((await db.select().from(commerceOrders).where(eq(commerceOrders.id, order.id)))[0].status).toBe(
      "refunded"
    );
    expect(
      (await db.select().from(commerceTransactions).where(eq(commerceTransactions.orderId, order.id)))[0].status
    ).toBe("refunded");
    expect((await listUserCommerceAccesses(user))[0].status).toBe("active");
    get.mockResolvedValue(payment());
    await expect(webhook()).rejects.toThrow();
    expect(sendPurchaseConfirmation).toHaveBeenCalledTimes(2);
  });
});
