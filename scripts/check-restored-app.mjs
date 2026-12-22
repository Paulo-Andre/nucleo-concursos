// Dentro da rede isolada. Nunca imprimir URLs do banco, mensagens SQL ou conteúdo do snapshot.

const url=new URL(process.env.DATABASE_URL);
if(url.hostname!=="127.0.0.1"||url.pathname!=="/restore_qa"||url.username!=="viewer")throw Error("Exclusivo da restauração em QA");
const origin="http://127.0.0.1:3000";
let response;
for(let i=0;i<55;i++){
  try{response=await fetch(origin+"/");break;}catch{await new Promise(resolve=>setTimeout(resolve,300));}
}
if(!response?.ok||!(await response.text()).includes("<html"))throw Error("Inicialização indisponível");
const settings=await fetch(origin+"/api/trpc/platform.settings");
const payload=await settings.json().catch(()=>null);
if(!settings.ok||!payload?.result){
  console.error("HTTP",settings.status,"tRPC",payload?.error?.json?.data?.code);
  throw Error("Configurações indisponíveis");
}
if(process.env.MYSQL_SERVER_PUBLIC_KEY_FILE){
  const ready=await fetch(origin+"/api/ready");
  if(!ready.ok||(await ready.json()).status!=="ready")throw Error("Banco indisponível para o candidato");
}
