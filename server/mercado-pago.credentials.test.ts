import { it } from "vitest";
import { checkPayment } from "./externalCredentials.qa";

it.skipIf(process.env.RUN_EXTERNAL_PAYMENTS_TESTS !== "1")("confere a conta sandbox do Mercado Pago sem cobrança", async () => {
  await checkPayment(process.env.MERCADO_PAGO_ACCESS_TOKEN, process.env.QA_MP_ACCOUNT_ID);
}, 20_000);
