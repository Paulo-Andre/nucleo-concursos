import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function contextFor(user: TrpcContext["user"]): TrpcContext {
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("limites de permissão", () => {
  it("não libera dados de estudo a uma sessão inexistente", async () => {
    const caller = appRouter.createCaller(contextFor(null));

    await expect(caller.commerce.myOrders()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(caller.commerce.checkout({ orderId: crypto.randomUUID() })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(caller.study.state()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("não libera rotas administrativas a um estudante comum", async () => {
    const caller = appRouter.createCaller(contextFor({
      id: 42,
      openId: "local:estudante",
      name: "Estudante",
      username: "estudante",
      email: "estudante@example.com",
      passwordHash: "hash-inacessivel",
      loginMethod: "local",
      role: "user",
      isBlocked: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    }));

    const id = crypto.randomUUID();
    await expect(caller.admin.commerce.orders({})).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.admin.commerce.approveOrder({ id })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.admin.commerce.cancelOrder({ id })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.admin.stats()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});
