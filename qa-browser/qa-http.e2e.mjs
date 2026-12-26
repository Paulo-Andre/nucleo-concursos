import { createHmac } from "node:crypto";
import { test, expect } from "@playwright/test";

test("QA isolado • webhook assinado, repetição, falhas e tempo de resposta", async ({request,baseURL},info)=>{
  test.skip(info.project.name!=="chromium-desktop","Um percurso para a API HTTP");
  expect(baseURL).toBe("http://127.0.0.1:3000");
  expect(process.env.DATABASE_URL?.endsWith("@127.0.0.1:3306/nucleo_qa")).toBe(true);
  const key=process.env.MERCADO_PAGO_WEBHOOK_SECRET;
  if (!key?.startsWith("qa_webhook_")) throw Error("Exige chave sintética de CI");
  const path="/api/payments/mercado-pago/webhook?data.id=123456";
  const send=(age=0,valid=true)=>{
    const ts=Math.floor(Date.now()/1000)-age;
    const digest=createHmac("sha256",valid?key:"invalid-qa")
      .update(`id:123456;request-id:qa-simulation;ts:${ts};`).digest("hex");
    return request.post(path,{maxRedirects:0,headers:{"x-request-id":"qa-simulation","x-signature":`ts=${ts},v1=${digest}`},
      data:{type:"payment",live_mode:false,data:{id:"123456"}}});
  };
  for(const response of await Promise.all([send(),send()])){
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({received:true,result:"simulation"});
  }
  for(const response of await Promise.all([send(900),send(0,false),request.post(path,{maxRedirects:0})])){
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({received:false});
  }
  const times=[];
  for(let round=0;round<10;round++){
    await Promise.all(["/api/health","/api/ready","/api/trpc/platform.settings"].map(async url=>{
      const start=performance.now();
      const response=await request.get(url,{maxRedirects:0});
      expect(response.status()).toBe(200);
      const data=await response.json();
      expect(data.status??data.result).toBeTruthy();
      times.push(performance.now()-start);
    }));
  }
  times.sort((a,b)=>a-b);
  console.log("HTTP QA • 30 leituras em 10 trios • p95 em ms",times[28].toFixed(1));
});
