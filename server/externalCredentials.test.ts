import { expect, it, vi } from "vitest";
import { checkResend, checkPayment } from "./externalCredentials.qa";

it("exige domínio de teste verificado e explica que 401 não autoriza ler domínios", async () => {
  const get = vi.fn()
    .mockResolvedValueOnce(new Response(null, { status: 401 }))
    .mockResolvedValueOnce(Response.json({ data: [{ name: "qa.invalid", status: "pending" }] }))
    .mockResolvedValueOnce(Response.json({ data: [{ name: "qa.invalid", status: "verified" }] }));
  await expect(checkResend("re_test", "qa.invalid", get)).rejects.toThrow(/Full access.*Sending access/);
  await expect(checkResend("re_test", "qa.invalid", get)).rejects.toThrow(/domínio/);
  await checkResend("re_test", "qa.invalid", get);
  expect(get.mock.calls.every(([url, options]) => url === "https://api.resend.com/domains" && options.method === "GET" && options.redirect === "error")).toBe(true);
});

it("aceita APP_USR de Checkout Pro só quando a identidade é o vendedor de teste esperado", async () => {
  const get = vi.fn()
    .mockResolvedValueOnce(Response.json({ id: 12 }))
    .mockResolvedValueOnce(Response.json({ id: 12 }))
    .mockResolvedValueOnce(Response.json({ id: 13 }))
    .mockResolvedValueOnce(Response.json({ id: 13 }));
  await expect(checkPayment("APP_USR-test", "13", get)).rejects.toThrow(/conta de teste/);
  await expect(checkPayment("TEST-test", "13", get)).rejects.toThrow(/conta/);
  await checkPayment("APP_USR-test", "13", get);
  await checkPayment("TEST-test", "13", get);
  expect(get).toHaveBeenCalledTimes(4);
  expect(get.mock.calls.every(([url, options]) => url === "https://api.mercadopago.com/users/me" && options.method === "GET" && options.redirect === "error")).toBe(true);
});
