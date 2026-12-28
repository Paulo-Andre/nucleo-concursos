import { and, count, desc, eq, gt, inArray, isNull, lte, or, sql } from "drizzle-orm";
import {
  adminAuditLogs,
  commerceCoupons,
  commerceOrderItems,
  commerceOrders,
  commercePlanCourses,
  commercePlans,
  commerceTransactions,
  courseEnrollments,
  courses,
  users,
} from "../drizzle/schema";
import { getDb, writeAdminAudit } from "./db";
import { sendPurchaseConfirmation } from "./email";
import { getEnrollmentLifecycleStatus } from "./enrollmentStatus";
import { effectiveCoursePrice, validateIndividualCoursePrice } from "../shared/courseCommerce";

export type CommercePlanInput = {
  code: string;
  title: string;
  description?: string | null;
  coverImageUrls?: string[];
  planType: "course_access" | "subscription";
  accessDurationDays: number;
  priceCents: number;
  isActive: boolean;
  isHighlighted: boolean;
  courseIds: string[];
};

export type CommerceCouponInput = {
  code: string;
  description?: string | null;
  discountType: "percentage" | "fixed_amount";
  discountValue: number;
  maxRedemptions?: number | null;
  startsAt?: Date | null;
  endsAt?: Date | null;
  isActive: boolean;
};

function normalizeCode(value: string) {
  return value.trim().toUpperCase();
}

function parseCourseIds(raw: string) {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === "string") : [];
  } catch {
    return [];
  }
}

function normalizePlanCoverImageUrls(raw: string[] | undefined) {
  return Array.from(new Set((raw ?? []).map(value => value.trim()).filter(Boolean))).slice(0, 3);
}

function parsePlanCoverImageUrls(raw: string | null | undefined) {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? normalizePlanCoverImageUrls(parsed.filter((value): value is string => typeof value === "string"))
      : [];
  } catch {
    return [];
  }
}

function isCouponAvailable(coupon: typeof commerceCoupons.$inferSelect, now = new Date()) {
  return coupon.isActive
    && (!coupon.startsAt || coupon.startsAt <= now)
    && (!coupon.endsAt || coupon.endsAt >= now)
    && (coupon.maxRedemptions === null || coupon.redeemedCount < coupon.maxRedemptions);
}

function calculateDiscount(subtotalCents: number, coupon: typeof commerceCoupons.$inferSelect | null) {
  if (!coupon) return 0;
  const proposed = coupon.discountType === "percentage"
    ? Math.floor((subtotalCents * coupon.discountValue) / 100)
    : coupon.discountValue;
  return Math.max(0, Math.min(subtotalCents, proposed));
}

async function courseIdsForPlan(planId: string) {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const links = await db.select({ courseId: commercePlanCourses.courseId }).from(commercePlanCourses).where(eq(commercePlanCourses.planId, planId));
  return links.map(link => link.courseId);
}

async function serializePlan(plan: typeof commercePlans.$inferSelect) {
  const courseIds = await courseIdsForPlan(plan.id);
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const storedCourses = courseIds.length
    ? await db.select({ id: courses.id, title: courses.title, track: courses.track, courseType: courses.courseType, courseArea: courses.courseArea, stateCode: courses.stateCode, description: courses.description, coverImageUrl: courses.coverImageUrl }).from(courses).where(inArray(courses.id, courseIds))
    : [];
  const coursesById = new Map(storedCourses.map(course => [course.id, course]));
  return { ...plan, coverImageUrls: parsePlanCoverImageUrls(plan.coverImageUrlsJson), courseIds, courses: courseIds.map(courseId => coursesById.get(courseId)).filter((course): course is NonNullable<typeof course> => Boolean(course)) };
}

async function ensurePlanCourses(courseIds: string[]) {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const uniqueCourseIds = courseIds.filter((courseId, index) => courseIds.indexOf(courseId) === index);
  if (!uniqueCourseIds.length) throw new Error("Associe ao menos um curso ao plano.");
  const rows = await db.select({ id: courses.id, isActive: courses.isActive }).from(courses).where(inArray(courses.id, uniqueCourseIds));
  if (rows.length !== uniqueCourseIds.length || rows.some(course => !course.isActive)) throw new Error("Todos os cursos vinculados devem existir e estar ativos.");
  return uniqueCourseIds;
}

export async function listPublicCommercePlans() {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const rows = await db.select().from(courses).where(and(
    eq(courses.isActive, true), eq(courses.isStorePublished, true), eq(courses.salesEnabled, true),
  )).orderBy(courses.title);
  return rows.map(course => ({
    id: course.id, title: course.title, description: course.description,
    coverImageUrls: course.coverImageUrl ? [course.coverImageUrl] : [],
    priceCents: effectiveCoursePrice(course), regularPriceCents: course.priceCents,
    promotionalPriceCents: course.promotionalPriceCents, accessDurationDays: course.accessDurationDays,
    planType: "single_course" as const, courseIds: [course.id],
    courses: [{ id: course.id, title: course.title, track: course.track, courseType: course.courseType,
      courseArea: course.courseArea, stateCode: course.stateCode, description: course.description,
      coverImageUrl: course.coverImageUrl }], isHighlighted: false,
  }));
}

export async function listManagedCourseCommerce() {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  return db.select({
    id: courses.id, title: courses.title, track: courses.track, isActive: courses.isActive,
    priceCents: courses.priceCents, promotionalPriceCents: courses.promotionalPriceCents,
    accessDurationDays: courses.accessDurationDays, isStorePublished: courses.isStorePublished,
    salesEnabled: courses.salesEnabled,
  }).from(courses).orderBy(courses.title);
}

export async function updateCourseCommerce(actorUserId: number, courseId: string, input: {
  priceCents: number; promotionalPriceCents: number | null; accessDurationDays: number | null;
  isStorePublished: boolean; salesEnabled: boolean;
}) {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const validation = validateIndividualCoursePrice(input);
  if (validation) throw new Error(validation);
  if (input.salesEnabled && !input.isStorePublished) throw new Error("Publique o curso antes de habilitar as vendas.");
  const [course] = await db.select({id:courses.id,title:courses.title,isActive:courses.isActive}).from(courses).where(eq(courses.id,courseId)).limit(1);
  if (!course) throw new Error("Curso não encontrado.");
  if (input.salesEnabled && !course.isActive) throw new Error("Ative o curso antes de habilitar vendas.");
  await db.update(courses).set(input).where(eq(courses.id,courseId));
  await writeAdminAudit(actorUserId,null,"ATUALIZACAO_COMERCIAL_CURSO",`Configuração comercial atualizada para o curso ${course.id}.`);
  return (await listManagedCourseCommerce()).find(row=>row.id===courseId)!;
}

export async function listManagedCommercePlans() {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const plans = await db.select().from(commercePlans).orderBy(desc(commercePlans.createdAt));
  return Promise.all(plans.map(serializePlan));
}

export async function createCommercePlan(actorUserId: number, input: CommercePlanInput) {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const courseIds = await ensurePlanCourses(input.courseIds);
  const id = crypto.randomUUID();
  const code = normalizeCode(input.code);
  await db.insert(commercePlans).values({
    id,
    code,
    title: input.title,
    description: input.description || null,
    coverImageUrlsJson: JSON.stringify(normalizePlanCoverImageUrls(input.coverImageUrls)),
    planType: input.planType,
    accessDurationDays: input.accessDurationDays,
    priceCents: input.priceCents,
    isActive: input.isActive,
    isHighlighted: input.isHighlighted,
    createdByUserId: actorUserId,
  });
  await db.insert(commercePlanCourses).values(courseIds.map(courseId => ({ planId: id, courseId })));
  await writeAdminAudit(actorUserId, null, "CRIACAO_DE_PLANO_COMERCIAL", `Plano ${code} criado com ${courseIds.length} curso(s).`);
  const plan = (await db.select().from(commercePlans).where(eq(commercePlans.id, id)).limit(1))[0];
  if (!plan) throw new Error("Plano não foi salvo.");
  return serializePlan(plan);
}

export async function updateCommercePlan(actorUserId: number, planId: string, input: CommercePlanInput) {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const current = (await db.select().from(commercePlans).where(eq(commercePlans.id, planId)).limit(1))[0];
  if (!current) throw new Error("Plano não encontrado.");
  const courseIds = await ensurePlanCourses(input.courseIds);
  await db.update(commercePlans).set({
    code: normalizeCode(input.code), title: input.title, description: input.description || null,
    coverImageUrlsJson: JSON.stringify(normalizePlanCoverImageUrls(input.coverImageUrls)),
    planType: input.planType, accessDurationDays: input.accessDurationDays, priceCents: input.priceCents,
    isActive: input.isActive, isHighlighted: input.isHighlighted,
  }).where(eq(commercePlans.id, planId));
  await db.delete(commercePlanCourses).where(eq(commercePlanCourses.planId, planId));
  await db.insert(commercePlanCourses).values(courseIds.map(courseId => ({ planId, courseId })));
  await writeAdminAudit(actorUserId, null, "ATUALIZACAO_DE_PLANO_COMERCIAL", `Plano ${current.code} atualizado.`);
  const plan = (await db.select().from(commercePlans).where(eq(commercePlans.id, planId)).limit(1))[0];
  if (!plan) throw new Error("Plano não foi atualizado.");
  return serializePlan(plan);
}

export async function listManagedCommerceCoupons() {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  return db.select().from(commerceCoupons).orderBy(desc(commerceCoupons.createdAt));
}

export async function createCommerceCoupon(actorUserId: number, input: CommerceCouponInput) {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const id = crypto.randomUUID();
  const code = normalizeCode(input.code);
  await db.insert(commerceCoupons).values({
    id, code, description: input.description || null, discountType: input.discountType, discountValue: input.discountValue,
    maxRedemptions: input.maxRedemptions ?? null, startsAt: input.startsAt ?? null, endsAt: input.endsAt ?? null,
    isActive: input.isActive, createdByUserId: actorUserId,
  });
  await writeAdminAudit(actorUserId, null, "CRIACAO_DE_CUPOM", `Cupom ${code} criado.`);
  return (await db.select().from(commerceCoupons).where(eq(commerceCoupons.id, id)).limit(1))[0];
}

export async function updateCommerceCoupon(actorUserId: number, couponId: string, input: CommerceCouponInput) {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const current = (await db.select().from(commerceCoupons).where(eq(commerceCoupons.id, couponId)).limit(1))[0];
  if (!current) throw new Error("Cupom não encontrado.");
  await db.update(commerceCoupons).set({
    code: normalizeCode(input.code), description: input.description || null, discountType: input.discountType, discountValue: input.discountValue,
    maxRedemptions: input.maxRedemptions ?? null, startsAt: input.startsAt ?? null, endsAt: input.endsAt ?? null, isActive: input.isActive,
  }).where(eq(commerceCoupons.id, couponId));
  await writeAdminAudit(actorUserId, null, "ATUALIZACAO_DE_CUPOM", `Cupom ${current.code} atualizado.`);
  return (await db.select().from(commerceCoupons).where(eq(commerceCoupons.id, couponId)).limit(1))[0];
}

/** Exclui somente o cupom do catálogo; pedidos e transações preservam seus valores e códigos consolidados. */
export async function deleteCommerceCoupon(actorUserId: number, couponId: string) {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const current = (await db.select().from(commerceCoupons).where(eq(commerceCoupons.id, couponId)).limit(1))[0];
  if (!current) throw new Error("Cupom não encontrado.");
  await db.delete(commerceCoupons).where(eq(commerceCoupons.id, couponId));
  await writeAdminAudit(actorUserId, null, "EXCLUSAO_DE_CUPOM", `Cupom ${current.code} excluído; pedidos anteriores foram preservados.`);
  return { id: current.id, code: current.code };
}

async function serializeOrder(order: typeof commerceOrders.$inferSelect) {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const item = (await db.select().from(commerceOrderItems).where(eq(commerceOrderItems.orderId, order.id)).limit(1))[0] ?? null;
  const transactions = await db.select().from(commerceTransactions).where(eq(commerceTransactions.orderId, order.id)).orderBy(desc(commerceTransactions.createdAt));
  const status = order.status === "pending_payment" && order.expiresAt && order.expiresAt <= new Date() ? "expired" as const : order.status;
  return { ...order, status, item: item ? { ...item, courseIds: parseCourseIds(item.courseIdsSnapshotJson) } : null, transactions };
}

export async function createCommerceOrder(userId: number, courseId: string, couponCode?: string | null) {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const orderId = crypto.randomUUID();
  const syntheticProductId = crypto.randomUUID();
  const normalizedCoupon = couponCode ? normalizeCode(couponCode) : null;
  const immediate = await db.transaction(async tx => {
    // Serializa concessões gratuitas da mesma conta antes de testar acesso existente.
    const [buyer] = await tx.select({ id: users.id, name: users.name, email: users.email }).from(users).where(eq(users.id, userId)).for("update");
    if (!buyer) throw new Error("Conta não encontrada.");
    const [course] = await tx.select().from(courses).where(eq(courses.id, courseId)).for("update");
    if (!course || !course.isActive || !course.isStorePublished || !course.salesEnabled)
      throw new Error("Este curso não está disponível para compra.");
    const validation = validateIndividualCoursePrice(course);
    if (validation) throw new Error(validation);
    const coupon = normalizedCoupon ? (await tx.select().from(commerceCoupons).where(eq(commerceCoupons.code,normalizedCoupon)).for("update"))[0] : null;
    const now = new Date();
    if (normalizedCoupon && (!coupon || !isCouponAvailable(coupon,now))) throw new Error("Este cupom não está disponível.");
    if (coupon && coupon.maxRedemptions !== null) {
      const [pending] = await tx.select({reserved:count()}).from(commerceOrders).where(and(
        eq(commerceOrders.couponCode,coupon.code),eq(commerceOrders.status,"pending_payment"),gt(commerceOrders.expiresAt,now),
      ));
      if (coupon.redeemedCount + pending.reserved >= coupon.maxRedemptions) throw new Error("Este cupom não está disponível.");
    }
    const payableBeforeCoupon = effectiveCoursePrice(course);
    const couponDiscount = calculateDiscount(payableBeforeCoupon,coupon);
    const totalCents = payableBeforeCoupon-couponDiscount;
    // O subtotal é o preço comercial vigente, já considerando promoção.
    // discountCents registra apenas o cupom, pois a validação posterior refaz esse cálculo.
    const subtotalCents = payableBeforeCoupon;
    const discountCents = couponDiscount;
    const provider = totalCents===0 ? "course_free_or_coupon" : "manual";
    const expiresAt = new Date(Math.min(now.getTime()+7*86400000,coupon?.endsAt?.getTime() ?? Infinity));
    if (expiresAt<=now) throw new Error("Este cupom expirou.");
    const existingEnrollment = totalCents === 0
      ? (await tx.select().from(courseEnrollments).where(and(eq(courseEnrollments.userId,userId),eq(courseEnrollments.courseId,course.id))).for("update"))[0]
      : undefined;
    if (existingEnrollment?.status === "active" && existingEnrollment.expiresAt > now)
      throw new Error("Você já possui acesso ativo a este curso.");
    const accessExpiresAt = course.accessDurationDays === null
      ? new Date("9999-12-31T23:59:59.000Z")
      : new Date(now.getTime()+course.accessDurationDays*86400000);
    await tx.insert(commerceOrders).values({id:orderId,userId,planId:syntheticProductId,couponCode:normalizedCoupon,
      subtotalCents,discountCents,totalCents,provider,expiresAt,
      ...(totalCents===0?{status:"paid" as const,paidAt:now,accessGrantedAt:now}:{})});
    await tx.insert(commerceOrderItems).values({orderId,planId:syntheticProductId,titleSnapshot:course.title,
      planTypeSnapshot:"course_access",accessDurationDaysSnapshot:course.accessDurationDays ?? 0,
      courseIdsSnapshotJson:JSON.stringify([course.id]),unitPriceCents:payableBeforeCoupon});
    await tx.insert(commerceTransactions).values({id:crypto.randomUUID(),orderId,provider,
      status:totalCents===0?"approved":"pending",amountCents:totalCents,processedAt:totalCents===0?now:null});
    if (totalCents === 0) {
      if (existingEnrollment) await tx.update(courseEnrollments).set({startAt:now,expiresAt:accessExpiresAt,status:"active",revokedAt:null,sourceOrderId:orderId,sourcePlanId:syntheticProductId}).where(eq(courseEnrollments.id,existingEnrollment.id));
      else await tx.insert(courseEnrollments).values({userId,courseId:course.id,startAt:now,expiresAt:accessExpiresAt,status:"active",createdByUserId:userId,sourceOrderId:orderId,sourcePlanId:syntheticProductId});
      if (normalizedCoupon) await tx.update(commerceCoupons).set({redeemedCount:sql`${commerceCoupons.redeemedCount} + 1`}).where(eq(commerceCoupons.code,normalizedCoupon));
    }
    return { totalCents, buyer, courseTitle:course.title, accessExpiresAt };
  });
  if (immediate.totalCents === 0) {
    try { await writeAdminAudit(userId,userId,"LIBERACAO_AUTOMATICA_CURSO_GRATUITO",`Acesso liberado ao curso ${courseId} pelo pedido ${orderId}.`); }
    catch (error) { console.error("[commerce] Falha ao registrar auditoria de curso gratuito", { orderId, message: error instanceof Error ? error.message : "erro desconhecido" }); }
    if (immediate.buyer.email) void sendPurchaseConfirmation({to:immediate.buyer.email,name:immediate.buyer.name,planTitle:immediate.courseTitle,accessExpiresAt:immediate.accessExpiresAt})
      .catch(error=>console.error("[commerce] Falha ao enviar confirmação de curso gratuito",{orderId,error:error instanceof Error?error.message:"erro desconhecido"}));
  }
  const [order] = await db.select().from(commerceOrders).where(eq(commerceOrders.id,orderId)).limit(1);
  if (!order) throw new Error("Pedido não foi salvo.");
  return serializeOrder(order);
}

export async function listUserCommerceOrders(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const orders = await db.select().from(commerceOrders).where(eq(commerceOrders.userId, userId)).orderBy(desc(commerceOrders.createdAt));
  return Promise.all(orders.map(serializeOrder));
}

/** Matrículas da conta com dados do curso para a página Meus acessos. */
export async function listUserCommerceAccesses(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const enrollments = await db
    .select({
      id: courseEnrollments.id,
      courseId: courseEnrollments.courseId,
      startAt: courseEnrollments.startAt,
      expiresAt: courseEnrollments.expiresAt,
      status: courseEnrollments.status,
      sourceOrderId: courseEnrollments.sourceOrderId,
      sourcePlanId: courseEnrollments.sourcePlanId,
      revokedAt: courseEnrollments.revokedAt,
      createdAt: courseEnrollments.createdAt,
      courseTitle: courses.title,
      courseTrack: courses.track,
      courseType: courses.courseType,
      courseCoverImageUrl: courses.coverImageUrl,
    })
    .from(courseEnrollments)
    .leftJoin(courses, eq(courseEnrollments.courseId, courses.id))
    .where(eq(courseEnrollments.userId, userId))
    .orderBy(desc(courseEnrollments.createdAt));
  return enrollments.map(enrollment => ({
    ...enrollment,
    computedStatus: getEnrollmentLifecycleStatus(enrollment),
  }));
}

export async function listManagedCommerceOrders(status?: typeof commerceOrders.$inferSelect["status"]) {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const now = new Date();
  const pending = eq(commerceOrders.status, "pending_payment");
  const filter = status === "expired"
    ? or(eq(commerceOrders.status, "expired"), and(pending, lte(commerceOrders.expiresAt, now)))
    : status === "pending_payment"
      ? and(pending, or(isNull(commerceOrders.expiresAt), gt(commerceOrders.expiresAt, now)))
      : status ? eq(commerceOrders.status, status) : undefined;
  const orders = await db.select().from(commerceOrders).where(filter).orderBy(desc(commerceOrders.createdAt));
  return Promise.all(orders.map(async order => {
    const buyer = (await db.select({ id: users.id, name: users.name, username: users.username, email: users.email }).from(users).where(eq(users.id, order.userId)).limit(1))[0] ?? null;
    return { ...(await serializeOrder(order)), buyer };
  }));
}

export async function getCommerceMetrics() {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const [orders, transactions, activeEnrollments] = await Promise.all([
    db.select({ status: commerceOrders.status, totalCents: commerceOrders.totalCents }).from(commerceOrders),
    db.select({ status: commerceTransactions.status }).from(commerceTransactions),
    db.select({ id: courseEnrollments.id }).from(courseEnrollments).where(and(eq(courseEnrollments.status, "active"), lte(courseEnrollments.startAt, new Date()), gt(courseEnrollments.expiresAt, new Date()))),
  ]);
  const paidOrders = orders.filter(order => order.status === "paid");
  return {
    totalOrders: orders.length,
    paidOrders: paidOrders.length,
    approvedPayments: transactions.filter(transaction => transaction.status === "approved").length,
    revenueCents: paidOrders.reduce((total, order) => total + order.totalCents, 0),
    conversionRate: orders.length ? Math.round((paidOrders.length / orders.length) * 10_000) / 100 : 0,
    activeEnrollments: activeEnrollments.length,
  };
}

export class PaymentReviewRequired extends Error {}

export async function approveCommerceOrder(actorUserId: number, orderId: string, provider = "manual", providerReference?: string | null) {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");

  const committed = await db.transaction(async tx => {
    // Serializa confirmações simultâneas (webhook duplicado, clique ROOT e reenvio).
    await tx.execute(sql`SELECT ${commerceOrders.id} FROM ${commerceOrders} WHERE ${commerceOrders.id} = ${orderId} FOR UPDATE`);
    const order = (await tx.select().from(commerceOrders).where(eq(commerceOrders.id, orderId)).limit(1))[0];
    if (!order) throw new Error("Pedido não encontrado.");
    if (provider === "mercado_pago" && (order.provider !== provider || !providerReference)) {
      throw new Error("Pagamento divergente do pedido.");
    }
    if (provider === "mercado_pago" && order.status === "paid" && order.providerReference !== providerReference)
      throw new PaymentReviewRequired("Segundo pagamento para pedido já quitado.");
    if (order.status === "cancelled" || order.status === "expired")
      throw new PaymentReviewRequired("Pedido cancelado ou expirado.");
    if (order.status === "paid") return { saved: order, newlyPaid: false as const };
    if (order.status !== "pending_payment") throw new Error("Somente pedidos aguardando pagamento podem ser aprovados.");

    // Duas compras distintas da mesma conta também precisam somar as vigências.
    const [buyer] = await tx.select({ name: users.name, email: users.email }).from(users).where(eq(users.id, order.userId)).for("update");
    if (!buyer) throw new Error("Conta não encontrada.");
    if (order.expiresAt && order.expiresAt <= new Date()) throw new PaymentReviewRequired("Este pedido expirou.");
    if (order.couponCode) {
      const [coupon] = await tx.select().from(commerceCoupons).where(eq(commerceCoupons.code, order.couponCode)).for("update");
      if (!coupon || !isCouponAvailable(coupon) || calculateDiscount(order.subtotalCents, coupon) !== order.discountCents)
        throw new PaymentReviewRequired("Este cupom não está disponível.");
    }
    const item = (await tx.select().from(commerceOrderItems).where(eq(commerceOrderItems.orderId, orderId)).limit(1))[0];
    if (!item) throw new Error("Item do pedido não encontrado.");
    const courseIds = parseCourseIds(item.courseIdsSnapshotJson);
    if (!courseIds.length) throw new Error("O pedido não possui cursos para liberar.");
    const now = new Date();
    const lifetime = item.accessDurationDaysSnapshot === 0;
    const durationMs = item.accessDurationDaysSnapshot * 24 * 60 * 60 * 1000;

    let expiration: Date | undefined;
    for (const courseId of courseIds) {
      const enrollment = (await tx.select().from(courseEnrollments).where(and(eq(courseEnrollments.userId, order.userId), eq(courseEnrollments.courseId, courseId))).limit(1).for("update"))[0];
      const existingLifetime = enrollment?.expiresAt.getUTCFullYear() >= 9999;
      const base = enrollment?.status === "active" && enrollment.expiresAt > now ? enrollment.expiresAt : now;
      const end = lifetime || existingLifetime ? new Date("9999-12-31T23:59:59.000Z") : new Date(base.getTime() + durationMs);
      if (!expiration || end < expiration) expiration = end;
      if (enrollment && enrollment.status === "active" && enrollment.expiresAt > now) {
        await tx.update(courseEnrollments).set({ expiresAt: end, status: "active", revokedAt: null, sourceOrderId: order.id, sourcePlanId: item.planId }).where(eq(courseEnrollments.id, enrollment.id));
      } else if (enrollment) {
        await tx.update(courseEnrollments).set({ startAt: now, expiresAt: end, status: "active", revokedAt: null, sourceOrderId: order.id, sourcePlanId: item.planId }).where(eq(courseEnrollments.id, enrollment.id));
      } else {
        await tx.insert(courseEnrollments).values({ userId: order.userId, courseId, startAt: now, expiresAt: end, status: "active", createdByUserId: actorUserId, sourceOrderId: order.id, sourcePlanId: item.planId });
      }
    }
    await tx.update(commerceOrders).set({ status: "paid", provider, providerReference: providerReference || null, paidAt: now, accessGrantedAt: now }).where(eq(commerceOrders.id, orderId));
    await tx.update(commerceTransactions).set({ status: "approved", provider, providerReference: providerReference || null, processedAt: now }).where(eq(commerceTransactions.orderId, orderId));
    if (order.couponCode) await tx.update(commerceCoupons).set({ redeemedCount: sql`${commerceCoupons.redeemedCount} + 1` }).where(eq(commerceCoupons.code, order.couponCode));
    const saved = (await tx.select().from(commerceOrders).where(eq(commerceOrders.id, orderId)).limit(1))[0];
    if (!saved) throw new Error("Pedido não foi atualizado.");

    return { saved, newlyPaid: true as const, buyer, itemTitle: item.titleSnapshot, courseCount: courseIds.length, expiration: expiration! };
  });

  if (!committed.newlyPaid) return serializeOrder(committed.saved);
  // Integrações externas não executam dentro da transação: falhas de e-mail não revertem matrículas.
  try {
    await writeAdminAudit(actorUserId, committed.saved.userId, "APROVACAO_DE_PEDIDO_COMERCIAL", `Pedido ${orderId} aprovado; ${committed.courseCount} matrícula(s) concedida(s).`);
  } catch (error) {
    console.error("[commerce] Falha ao registrar auditoria da compra", { orderId, message: error instanceof Error ? error.message : "erro desconhecido" });
  }
  if (committed.buyer?.email) {
    void sendPurchaseConfirmation({
      to: committed.buyer.email,
      name: committed.buyer.name,
      planTitle: committed.itemTitle,
      accessExpiresAt: committed.expiration,
    }).catch(error => console.error("[commerce] Falha ao enviar confirmação de compra", { orderId, error: error instanceof Error ? error.message : "erro desconhecido" }));
  }
  return serializeOrder(committed.saved);
}

export async function cancelCommerceOrder(actorUserId: number, orderId: string) {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const saved = await db.transaction(async tx => {
    const [order] = await tx.select().from(commerceOrders).where(eq(commerceOrders.id, orderId)).for("update");
    if (!order) throw new Error("Pedido não encontrado.");
    if (order.status !== "pending_payment") throw new Error("Somente pedidos aguardando pagamento podem ser cancelados.");
    const now = new Date();
    await tx.update(commerceOrders).set({ status: "cancelled", cancelledAt: now }).where(eq(commerceOrders.id, orderId));
    await tx.update(commerceTransactions).set({ status: "cancelled", processedAt: now }).where(eq(commerceTransactions.orderId, orderId));
    await tx.insert(adminAuditLogs).values({ actorUserId, affectedUserId: order.userId, action: "CANCELAMENTO_DE_PEDIDO_COMERCIAL", detail: `Pedido ${order.id} cancelado.` });
    return { ...order, status: "cancelled" as const, cancelledAt: now };
  });
  return serializeOrder(saved);
}
