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
// A aplicação pode responder HTTP 200 com padrões quando não consegue consultar o banco.
const {createConnection}=await import("mysql2/promise");
if(process.env.MYSQL_SERVER_PUBLIC_KEY_FILE){
  const {readFileSync}=await import("node:fs");
  url.searchParams.set("serverPublicKey",readFileSync(process.env.MYSQL_SERVER_PUBLIC_KEY_FILE,"utf8").replace(/\x00$/,"").trim());
}
const db=await createConnection(url.toString());
try{
  const [[row]]=await db.query("SELECT brandName,primaryColor, faviconUrl FROM platformGeneralSettings WHERE id=1");
  const data=payload.result.data?.json??payload.result.data;
  if(!data||!Object.hasOwn(data,"brandName")||!Object.hasOwn(data,"primaryColor"))throw Error("Resposta de configuração incompleta");
  if(row){
    const fields=process.env.MYSQL_SERVER_PUBLIC_KEY_FILE?["brandName","primaryColor","faviconUrl"]:["brandName","primaryColor"];
    if(fields.some(field=>data[field]!==row[field]))throw Error("Configuração diferente do registro restaurado");
  }
}finally{await db.end()}
