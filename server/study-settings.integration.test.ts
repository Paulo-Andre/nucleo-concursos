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
   const denied=appRouter.createCaller({user:{...user,role:"user"}} as TrpcContext).study.preferences;
   await expect(denied.list({courseId})).rejects.toThrow();
   for(const [field,value] of [["exam","2026-02-30"],["goal","0"],["favorites","a,b,c<"],["role","admin"],["weekdays","11"],["weekdays",""],["week","{}"]] as const)
     await expect(api.set({courseId,field:field as "goal",value})).rejects.toThrow();
 }finally{
   for(const field of ["goal","favorites"])await db.delete(studyNotes).where(and(eq(studyNotes.userId,user.id),eq(studyNotes.moduleId,settingKey(courseId,field))));
 }
});
