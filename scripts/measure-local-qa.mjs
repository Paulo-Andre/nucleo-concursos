// Só o servidor da base descartável, sem cookies ou chamadas de escrita.
import {performance} from "node:perf_hooks";
const db=new URL(process.env.DATABASE_URL??"");
if(process.env.NODE_ENV!=="test"||db.hostname!=="127.0.0.1"||db.pathname!=="/nucleo_qa")throw Error("Ambiente de QA obrigatório");
const origin="http://127.0.0.1:3102";
for(let i=0;i<60;i++){
  try{if((await fetch(origin+"/api/ready")).ok)break;}catch{}
  await new Promise(resolve=>setTimeout(resolve,250));
}
for(const route of ["/","/api/ready","/api/trpc/platform.settings"]){
  async function run(){
    const start=performance.now();
    const response=await fetch(origin+route,{signal:AbortSignal.timeout(5000),redirect:"error"});
    if(!response.ok)throw Error(route+" HTTP "+response.status);
    await response.arrayBuffer();
    return performance.now()-start;
  }
  await run();
  for(const parallel of [1,5]){
    const values=[];
    for(let batch=0;batch<(parallel===1?30:10);batch++)
      values.push(...await Promise.all(Array.from({length:parallel},run)));
    values.sort((a,b)=>a-b);
    const quantile=p=>values[Math.ceil(values.length*p)-1].toFixed(1);
    console.log(route,"paralelismo",parallel,"n",values.length,"p50",quantile(.5),"p95",quantile(.95),"ms");
  }
}
