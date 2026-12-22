import { it } from "vitest";
import { checkResend } from "./externalCredentials.qa";

it.skipIf(process.env.RUN_EXTERNAL_RESEND_TESTS !== "1")("consulta o domínio autorizado do Resend sem enviar mensagens", async () => {
  await checkResend(process.env.RESEND_API_KEY, process.env.QA_RESEND_DOMAIN);
}, 20_000);
