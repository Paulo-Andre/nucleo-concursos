// Somente contas sintéticas e rede isolada do ensaio.
const db=new URL(process.env.DATABASE_URL??"");
const password=process.env.QA_STUDENT_PASSWORD;
if(process.env.NODE_ENV!=="test"||db.hostname!=="127.0.0.1"||db.pathname!=="/nucleo_qa"||!password)
  throw Error("Base local e credenciais de QA obrigatórias");
const origin="http://127.0.0.1:3102";
const request=(path,options={})=>fetch(origin+path,{redirect:"error",signal:AbortSignal.timeout(7000),...options});
for(let i=0;i<50;i++){
  if(await request("/api/ready").then(r=>r.ok).catch(()=>false))break;
  await new Promise(resolve=>setTimeout(resolve,250));
}
const cookies=[];
for(const identifier of ["qa-aluno-mobile","qa-aluno-desktop"]){
  const response=await request("/api/trpc/auth.login",{method:"POST",headers:{origin,"content-type":"application/json"},
    body:JSON.stringify({json:{identifier,password}})});
  const cookie=response.headers.getSetCookie().map(c=>c.split(";")[0]).join("; ");
  if(!response.ok||!cookie)throw Error("Login de QA recusado "+response.status);
  cookies.push(cookie);
}
for(const cookie of cookies){
  const res=await request("/api/trpc/admin.auditLogs",{headers:{cookie}});
  if(res.status!==403)throw Error("Verificar isolamento de perfis "+res.status);
}
console.log("Auditoria negada aos dois alunos (403)");
for(const path of ["study.state","study.questions.list","study.preferences.list"]){
  const query=path==="study.preferences.list"?"?input="+encodeURIComponent(JSON.stringify({json:{courseId:"pf-agente"}})):"";
  async function sample(n){
    const start=performance.now();
    const res=await request("/api/trpc/"+path+query,{headers:{cookie:cookies[n%2]}});
    const body=await res.json();
    if(!res.ok||!body.result?.data?.json)throw Error(path+" HTTP "+res.status);
    return performance.now()-start;
  }
  await Promise.all([sample(0),sample(1)]);
  const values=[];
  for(let i=0;i<10;i++)values.push(...await Promise.all(Array.from({length:5},(_,n)=>sample(i+n))));
  values.sort((a,b)=>a-b);
  console.log(path,"n",values.length,"p50",values[24].toFixed(1),"p95",values[47].toFixed(1),"ms");
}
