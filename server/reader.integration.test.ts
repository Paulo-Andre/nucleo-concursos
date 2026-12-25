import {expect,it} from "vitest";
import {getDb,getUserByUsername,getStudyCourseProgress} from "./db";
import {appRouter} from "./routers";
import type {TrpcContext} from "./_core/context";
import {studyNotes} from "../drizzle/schema";
import {and,eq} from "drizzle-orm";
import {settingKey} from "./studySettings";

it.skipIf(!process.env.DATABASE_URL?.endsWith("/nucleo_qa"))("retoma em outra sessão, preserva pico e rejeita edição obsoleta",async()=>{
 const user=await getUserByUsername("paulo");
 const db=await getDb();
 if(!user||!db)throw Error("Banco de teste necessário");
 const api=()=>appRouter.createCaller({user} as TrpcContext).study.reading;
 const courseId="pf-agente",contentId=(await getStudyCourseProgress(user.id,courseId,true)).contents[0].id;
 const key={courseId,contentId,resource:"text",owner:user.id};
 const videoResource="video-qa123";
 const value=JSON.stringify({progress:.92,peak:.92,marks:[],bookmarks:[.3]});
 expect(await api().get(key)).toBeNull();
 try{
  const first=await api().save({...key,value,expected:null});
  expect(await api().get(key)).toBe(first);
  expect(JSON.parse(first).bookmarks).toEqual([.3]);
  const next=await api().save({...key,value:JSON.stringify({...JSON.parse(first),progress:.2,peak:.2}),expected:first});
  expect(JSON.parse(next).peak).toBe(.92);
  await expect(api().save({...key,value,expected:first})).rejects.toThrow();
  await expect(api().get({...key,owner:user.id+1})).rejects.toThrow();
  const videoKey={...key,resource:videoResource};
  expect(await api().get(videoKey)).toBeNull();
  const video=await api().save({...videoKey,value:JSON.stringify(245),expected:null});
  expect(await api().get(videoKey)).toBe(video);
  await expect(api().save({...videoKey,value:JSON.stringify(99999),expected:video})).rejects.toThrow();
  await expect(api().get({...key,contentId:2147483647})).rejects.toThrow();
  await expect(api().save({...key,value:'{"progress":3}',expected:next})).rejects.toThrow();
 }finally{
  await db.delete(studyNotes).where(and(eq(studyNotes.userId,user.id),eq(studyNotes.moduleId,settingKey(courseId,"reader:"+contentId+":text"))));
  await db.delete(studyNotes).where(and(eq(studyNotes.userId,user.id),eq(studyNotes.moduleId,settingKey(courseId,"reader:"+contentId+":"+videoResource))));
 }
});
