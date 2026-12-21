import {it,expect} from "vitest";
import {and,eq,like} from "drizzle-orm";
import {studyNotes} from "../drizzle/schema";
import {getDb,getUserByUsername} from "./db";
import {appRouter} from "./routers";
import type {TrpcContext} from "./_core/context";
import {settingKey} from "./studySettings";

it.skipIf(!process.env.DATABASE_URL?.endsWith("/nucleo_qa"))("sincroniza editais extensos por titular e curso sem duplicar a versão",async()=>{
  const user=(await getUserByUsername("paulo"))!;
  const db=(await getDb())!;
  const archive=appRouter.createCaller({user} as TrpcContext).study.editions;
  const other=appRouter.createCaller({user:{...user,role:"user"}} as TrpcContext).study.editions;
  const courseId="qa-"+crypto.randomUUID();
  const text=Array.from({length:800},(_,i)=>"Direito | "+i+" "+"Ó".repeat(48)).join("\n");
  const data={courseId,text,source:"https://example.org/edital"};
  try{
    await expect(other.list({courseId})).rejects.toThrow();
    await expect(archive.add({...data,source:"http://example.org/"})).rejects.toThrow();
    await expect(archive.add({...data,text:"Sem assunto"})).rejects.toThrow();
    const versions=await Promise.all([archive.add(data),archive.add(data)]);
    expect(versions[0]).toEqual(versions[1]);
    const rows=await archive.list({courseId});
    expect(rows).toHaveLength(1);
    expect(rows[0].text).toBe(text);
    for(let i=0;i<10;i++)await archive.add({...data,text:"Direito | tema "+i});
    const recent=await archive.list({courseId});
    expect(recent).toHaveLength(10);
    const older=await archive.list({courseId,before:recent[9].cursor});
    expect(older).toEqual(rows);
    await expect(archive.list({courseId,before:-1})).rejects.toThrow();
    expect(await archive.list({courseId:courseId+"2"})).toEqual([]);
  }finally{
    await db.delete(studyNotes).where(and(eq(studyNotes.userId,user.id),
      like(studyNotes.moduleId,settingKey(courseId,"editions").slice(0,32)+":%")));
  }
});
