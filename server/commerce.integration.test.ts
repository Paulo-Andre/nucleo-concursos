import { and, eq, inArray } from "drizzle-orm";
import { createHmac } from "node:crypto";
import { Payment } from "mercadopago";
import { describe, expect, it, vi } from "vitest";
import {
  commerceCoupons,
  commerceOrderItems,
  commerceOrders,
  commerceTransactions,
  courseEnrollments,
  courses,
} from "../drizzle/schema";
import { approveCommerceOrder, createCommerceCoupon, createCommerceOrder, deleteCommerceCoupon, listUserCommerceAccesses } from "./commerce";
import { createLocalUser, deleteManagedUser, getDb } from "./db";
import { processMercadoPagoWebhook } from "./mercadoPago";

describe.skipIf(!process.env.DATABASE_URL?.split("?")[0].endsWith("/nucleo_qa"))("ciclo de venda individual de curso e matrícula", () => {
  it("aplica cupom integral, cria pedido pendente, aprova pagamento e renova o acesso", async () => {
    const db = await getDb();
    expect(db).toBeTruthy();
    if (!db) return;

    const course = (await db.select().from(courses).where(eq(courses.isActive, true)).limit(1))[0];
    expect(course).toBeTruthy();
    if (!course) return;

    const token = `qa-commerce-${Date.now().toString(36)}`;
    const actor = await createLocalUser({ name: "ROOT comercial QA", username: `${token}-root`, email: `${token}-root@example.invalid`, cpf: null, passwordHash: "hash-de-teste-nao-utilizado", role: "admin" });
    const learner = await createLocalUser({ name: "Aluno comercial QA", username: `${token}-student`, email: `${token}-student@example.invalid`, cpf: null, passwordHash: "hash-de-teste-nao-utilizado" });
    const previousCommercial = { priceCents: course.priceCents, promotionalPriceCents: course.promotionalPriceCents, accessDurationDays: course.accessDurationDays, isStorePublished: course.isStorePublished, salesEnabled: course.salesEnabled };
    await db.update(courses).set({ priceCents: 19_900, promotionalPriceCents: null, accessDurationDays: 30, isStorePublished: true, salesEnabled: true }).where(eq(courses.id, course.id));
    let couponId: string | null = null;
    let orderIds: string[] = [];

    try {
      const coupon = await createCommerceCoupon(actor.id, {
        code: `${token}-free`, description: "Cupom integral de QA", discountType: "percentage", discountValue: 100, maxRedemptions: 1, isActive: true,
      });
      couponId = coupon?.id ?? null;

      const freeOrder = await createCommerceOrder(learner.id, course.id, `${token}-free`);
      orderIds.push(freeOrder.id);
      expect(freeOrder.status).toBe("paid");
      expect(freeOrder.totalCents).toBe(0);
      expect(freeOrder.transactions[0]?.status).toBe("approved");

      const firstEnrollment = (await db.select().from(courseEnrollments).where(and(eq(courseEnrollments.userId, learner.id), eq(courseEnrollments.courseId, course.id))).limit(1))[0];
      expect(firstEnrollment?.status).toBe("active");
      expect(firstEnrollment?.sourceOrderId).toBe(freeOrder.id);
      expect(firstEnrollment?.expiresAt.getTime()).toBeGreaterThan(Date.now());
      const firstExpiration = firstEnrollment?.expiresAt.getTime() ?? 0;

      const accesses = await listUserCommerceAccesses(learner.id);
      expect(accesses).toHaveLength(1);
      expect(accesses[0]).toMatchObject({
        courseId: course.id,
        courseTitle: course.title,
        courseType: course.courseType,
        computedStatus: "active",
        sourceOrderId: freeOrder.id,
      });

      const paidOrder = await createCommerceOrder(learner.id, course.id);
      orderIds.push(paidOrder.id);
      expect(paidOrder.status).toBe("pending_payment");
      expect(paidOrder.totalCents).toBe(19_900);

      // A preferência é coberta com o SDK isolado em commercial-flow.integration.test.ts.
      const requestId="qa-replay";
      const timestamp=String(Math.floor(Date.now()/1000));
      const secret=process.env.MERCADO_PAGO_WEBHOOK_SECRET!.trim();
      const signature=createHmac("sha256",secret).update(`id:456789;request-id:${requestId};ts:${timestamp};`).digest("hex");
      const notice={topic:"payment",dataId:"456789",xRequestId:requestId,xSignature:`ts=${timestamp},v1=${signature}`};
      const provider=vi.spyOn(Payment.prototype,"get").mockResolvedValue({
        id:456789,external_reference:paidOrder.id,status:"rejected",currency_id:"BRL",transaction_amount:199,
      } as Awaited<ReturnType<Payment["get"]>>);
      try {
        const events=await Promise.all([processMercadoPagoWebhook(notice),processMercadoPagoWebhook(notice)]);
        expect(events.map(event=>event.action).sort()).toEqual(["ignored","recorded"]);
      } finally {
        provider.mockRestore();
      }

      const [approvedOrder, duplicateApproval] = await Promise.all([
        approveCommerceOrder(actor.id, paidOrder.id, "manual", "QA-TRANSFER-001"),
        approveCommerceOrder(actor.id, paidOrder.id, "manual", "QA-TRANSFER-001"),
      ]);
      expect(duplicateApproval.status).toBe("paid");
      expect(approvedOrder.status).toBe("paid");
      expect(approvedOrder.providerReference).toBe("QA-TRANSFER-001");

      const renewedEnrollment = (await db.select().from(courseEnrollments).where(and(eq(courseEnrollments.userId, learner.id), eq(courseEnrollments.courseId, course.id))).limit(1))[0];
      expect(renewedEnrollment?.expiresAt.getTime()).toBeGreaterThan(firstExpiration);
      expect(Math.round(((renewedEnrollment?.expiresAt.getTime() ?? 0) - firstExpiration) / 86400000)).toBe(30);
      expect(renewedEnrollment?.sourceOrderId).toBe(paidOrder.id);

      const savedCoupon = (await db.select().from(commerceCoupons).where(eq(commerceCoupons.id, couponId!)).limit(1))[0];
      expect(savedCoupon?.redeemedCount).toBe(1);

      await deleteCommerceCoupon(actor.id, couponId!);
      couponId = null;
      expect(await db.select().from(commerceCoupons).where(eq(commerceCoupons.id, savedCoupon!.id))).toHaveLength(0);
      expect((await db.select().from(commerceOrders).where(eq(commerceOrders.id, freeOrder.id)).limit(1))[0]?.couponCode).toBe(`${token}-FREE`.toUpperCase());
      expect(await db.select().from(commerceTransactions).where(eq(commerceTransactions.orderId, freeOrder.id))).toHaveLength(1);
    } finally {
      if (orderIds.length) {
        await db.delete(commerceTransactions).where(inArray(commerceTransactions.orderId, orderIds));
        await db.delete(commerceOrderItems).where(inArray(commerceOrderItems.orderId, orderIds));
        await db.delete(commerceOrders).where(inArray(commerceOrders.id, orderIds));
      }
      await db.delete(courseEnrollments).where(eq(courseEnrollments.userId, learner.id));
      if (couponId) await db.delete(commerceCoupons).where(eq(commerceCoupons.id, couponId));
      await db.update(courses).set(previousCommercial).where(eq(courses.id, course.id));
      await deleteManagedUser(learner.id).catch(() => undefined);
      await deleteManagedUser(actor.id).catch(() => undefined);
    }
  }, 20_000);
});
