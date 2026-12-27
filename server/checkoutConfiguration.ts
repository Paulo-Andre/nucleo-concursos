export function expectedSeller() {
  if (process.env.NODE_ENV !== "production") return undefined;
  const seller = process.env.MERCADO_PAGO_COLLECTOR_ID?.trim();
  if (!seller || !/^[1-9]\d*$/.test(seller)) throw new Error("Configure o vendedor de produção.");
  return seller;
}

export function checkoutConfiguration() {
  const seller = expectedSeller();
  if (!process.env.MERCADO_PAGO_ACCESS_TOKEN?.trim() || !process.env.MERCADO_PAGO_WEBHOOK_SECRET?.trim())
    throw new Error("A integração de pagamentos ainda não está configurada.");
  const origin = process.env.PUBLIC_APP_URL?.trim().replace(/\/$/, "");
  if (!origin || !origin.startsWith("https://") || !URL.canParse(origin) || new URL(origin).origin !== origin)
    throw new Error("Configure a URL pública HTTPS do checkout.");
  return { seller, origin };
}
