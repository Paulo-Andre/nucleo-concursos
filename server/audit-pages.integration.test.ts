import {it,expect} from "vitest";
import {getDb,getUserByUsername} from "./db";
import {appRouter} from "./routers";
import {adminAuditLogs} from "../drizzle/schema";
import {eq} from "drizzle-orm";
import type {TrpcContext} from "./_core/context";

it.skipIf(!process.env.DATABASE_URL?.endsWith("/nucleo_qa"))("restringe a auditoria e pagina ações sem repetir eventos",async()=>{
  const db=(await getDb())!,user=(await getUserByUsername("paulo"))!;
  const api=appRouter.createCaller({user} as TrpcContext).admin;
  const denied=appRouter.createCaller({user:{...user,role:"user"}} as TrpcContext).admin;
  const action="QA-"+crypto.randomUUID();
  await expect(denied.auditLogs({action})).rejects.toThrow();
  try{
    await db.insert(adminAuditLogs).values(Array.from({length:11},(_,i)=>({actorUserId:user.id,action,detail:String(i)})));
    const rows=await api.auditLogs({action});
    expect(rows).toHaveLength(9);
    const previous=await api.auditLogs({action,before:rows[7].id});
    expect(previous).toHaveLength(3);
    expect(previous[0].id).toBe(rows[8].id);
    expect(previous.map(r=>r.detail)).toEqual(["2","1","0"]);
    await expect(api.auditLogs({before:-1})).rejects.toThrow();
  }finally{await db.delete(adminAuditLogs).where(eq(adminAuditLogs.action,action));}
});
