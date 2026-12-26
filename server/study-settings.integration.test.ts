import {expect,it} from "vitest";
import {getDb,getUserByUsername} from "./db";
import {appRouter} from "./routers";
import type {TrpcContext} from "./_core/context";
import {studyNotes} from "../drizzle/schema";
import {and,eq} from "drizzle-orm";
import {settingKey} from "./studySettings";

it.skipIf(!process.env.DATABASE_URL?.endsWith("/nucleo_qa"))("separa preferências por curso e titular e rejeita datas, metas e chaves inválidas",async()=>{
 const user=await getUserByUsername("paulo");
 const db=await getDb();
 if(!user||!db)throw Error("Banco de teste necessário");
 const api=appRouter.createCaller({user} as TrpcContext).study.preferences;
 const courseId="qa-"+crypto.randomUUID();
 try {
   expect(await api.list({courseId})).toEqual({});
   await api.set({courseId,field:"goal",value:"20"});
   await api.set({courseId,field:"favorites",value:"central-2,central-4"});
   await api.set({courseId,field:"goal",value:"30"});
   expect(await api.list({courseId})).toEqual({goal:"30",favorites:"central-2,central-4"});
   expect(await api.list({courseId:courseId+"z"})).toEqual({});
   const links=JSON.stringify([["direito|atos",22],["português|crase",0]]);
   await api.set({courseId,field:"links",value:links});
   expect((await api.list({courseId})).links).toBe(links);
   await expect(api.set({courseId,field:"links",value:'[["x",-1]]'})).rejects.toThrow();
   await api.set({courseId,field:"weekdays",value:"12",expected:null});
   await expect(api.set({courseId,field:"weekdays",value:"3",expected:null})).rejects.toThrow();
   await api.set({courseId,field:"weekdays",value:"34",expected:"12"});
   await expect(api.set({courseId,field:"weekdays",value:"4",expected:"12"})).rejects.toThrow();
   expect((await api.list({courseId})).weekdays).toBe("34");
   const attempt=JSON.stringify({startedAt:Date.now(),index:0,entries:[{id:"central-4",version:27,option:false}]});
   await api.set({courseId,field:"attempt",value:attempt,expected:null});
   expect((await api.list({courseId})).attempt).toBe(attempt);
   expect((await api.list({courseId:courseId+"z"})).attempt).toBeUndefined();
   await expect(api.set({courseId,field:"attempt",value:"",expected:null})).rejects.toThrow();
   await expect(api.set({courseId,field:"attempt",value:JSON.stringify({...JSON.parse(attempt),statement:"texto"}),expected:attempt})).rejects.toThrow();
   await api.set({courseId,field:"attempt",value:"",expected:attempt});
   expect((await api.list({courseId})).attempt).toBe("");
   const now=Date.now();
   const record=(at:number)=>api.set({courseId,field:"focus",value:JSON.stringify([{minutes:15,at}])});
   await Promise.all([record(now),record(now-1000000),record(now)]);
   expect(JSON.parse((await api.list({courseId})).focus!)).toEqual([{minutes:15,at:now-1000000},{minutes:15,at:now}]);
   await expect(record(now+86400000)).rejects.toThrow();
   const focusState=JSON.stringify({minutes:25,remaining:1200,deadline:now+1200000,history:[],updatedAt:now});
   await api.set({courseId,field:"focusState",value:focusState,expected:null});
   expect((await api.list({courseId})).focusState).toBe(focusState);
   await expect(api.set({courseId,field:"focusState",value:JSON.stringify({minutes:25,remaining:0,deadline:null,history:[],updatedAt:now}),expected:null})).rejects.toThrow();
   await expect(api.set({courseId,field:"focusState",value:JSON.stringify({minutes:90,remaining:0,deadline:null,history:[],updatedAt:now}),expected:focusState})).rejects.toThrow();
   const saveRule=(source:string,miss=1)=>api.set({courseId,field:"scores",value:JSON.stringify([{source,date:"2026-12-20T12:00:00.000Z",rules:{FGV:{hit:2,miss}}}])});
   await saveRule("https://example.org/edital.pdf");
   expect(JSON.parse((await api.list({courseId})).scores!)[0].rules.FGV.hit).toBe(2);
   await expect(saveRule("javascript:void(0)")).rejects.toThrow();
   await expect(saveRule("https://user:pass@example.org/")).rejects.toThrow();
   await expect(saveRule("",-1)).rejects.toThrow();
   const denied=appRouter.createCaller({user:{...user,role:"user"}} as TrpcContext).study.preferences;
   await expect(denied.list({courseId})).rejects.toThrow();
   for(const [field,value] of [["exam","2026-02-30"],["goal","0"],["favorites","a,b,c<"],["role","admin"],["weekdays","11"],["weekdays",""],["week","{}"]] as const)
     await expect(api.set({courseId,field:field as "goal",value})).rejects.toThrow();
 }finally{
   for(const field of ["goal","favorites","links","weekdays","focus","focusState","scores","attempt"])await db.delete(studyNotes).where(and(eq(studyNotes.userId,user.id),eq(studyNotes.moduleId,settingKey(courseId,field))));
 }
});
