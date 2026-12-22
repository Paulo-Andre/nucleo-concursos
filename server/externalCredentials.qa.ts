const options = (key: string): RequestInit => ({
  method: "GET",
  redirect: "error",
  signal: AbortSignal.timeout(12000),
  headers: { Authorization: `Bearer ${key}` },
});

export async function checkPayment(token = "", account = "", get = fetch) {
  if (!/^TEST-[\w-]+$/.test(token) || !/^\d+$/.test(account)) throw Error("Credenciais de sandbox ausentes ou inválidas");
  const response = await get("https://api.mercadopago.com/users/me", options(token));
  if (!response.ok) throw Error(`Mercado Pago HTTP ${response.status}`);
  if (String((await response.json()).id) !== account) throw Error("A conta de teste não corresponde à esperada");
}

export async function checkResend(key = "", domain = "", get = fetch) {
  if (!/^re_[\w-]+$/.test(key) || !domain.trim()) throw Error("Credenciais de teste de e-mail ausentes ou inválidas");
  const response = await get("https://api.resend.com/domains", options(key));
  if (!response.ok) throw Error(`Resend HTTP ${response.status}`);
  const { data } = await response.json();
  if (!Array.isArray(data) || !data.some(item => item.name === domain && item.status === "verified")) {
    throw Error("O domínio de teste verificado não foi localizado na resposta");
  }
}
