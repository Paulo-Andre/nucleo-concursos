import { expect, it, vi } from "vitest";
import { checkResend, checkPayment } from "./externalCredentials.qa";

it("exige um domínio de teste verificado e rejeita 401 sem incluir a chave", async () => {
  const get = vi.fn()
    .mockResolvedValueOnce(new Response(null, { status: 401 }))
    .mockResolvedValueOnce(Response.json({ data: [{ name: "qa.invalid", status: "pending" }] }))
    .mockResolvedValueOnce(Response.json({ data: [{ name: "qa.invalid", status: "verified" }] }));
  await expect(checkResend("re_test", "qa.invalid", get)).rejects.toThrow(/^Resend HTTP 401$/);
  await expect(checkResend("re_test", "qa.invalid", get)).rejects.toThrow(/domínio/);
  await checkResend("re_test", "qa.invalid", get);
  expect(get.mock.calls.every(([url, options]) => url === "https://api.resend.com/domains" && options.method === "GET" && options.redirect === "error")).toBe(true);
});

it("recusa chave de produção antes da rede e confere identidade de teste", async () => {
  const get = vi.fn().mockResolvedValueOnce(Response.json({ id: 12 })).mockResolvedValueOnce(Response.json({ id: 13 }));
  await expect(checkPayment("APP_USR-test", "13", get)).rejects.toThrow(/sandbox/);
  expect(get).not.toHaveBeenCalled();
  await expect(checkPayment("TEST-test", "13", get)).rejects.toThrow(/conta/);
  await checkPayment("TEST-test", "13", get);
  expect(get.mock.calls.every(([url, options]) => url === "https://api.mercadopago.com/users/me" && options.method === "GET" && options.redirect === "error")).toBe(true);
});
