import {it,expect} from "vitest";
import {eq} from "drizzle-orm";
import {questions,questionChangelog} from "../drizzle/schema";
import {getDb,getUserByUsername,listManagedQuestions,listStudyQuestions} from "./db";
import {appRouter} from "./routers";
import type {TrpcContext} from "./_core/context";

it.skipIf(!process.env.DATABASE_URL?.endsWith("/nucleo_qa"))("anula com justificativa, sem remover o gabarito, os vínculos ou o histórico",async()=>{
  const db=(await getDb())!;
  const root=(await getUserByUsername("paulo"))!;
  const teacher=appRouter.createCaller({user:root} as TrpcContext).admin.questions;
  const student=appRouter.createCaller({user:{...root,role:"user"}} as TrpcContext).admin.questions;
  const statement="QA-"+crypto.randomUUID();
  const original=(await listManagedQuestions({status:"published"})).find(q=>q.contentIds.length)!;
  const created=await teacher.create({statement,questionType:"certo_errado",options:[],answer:true,
    explanation:"Teste de preservação do gabarito.",difficulty:"basic",requiresReview:false,status:"published",contentIds:original.contentIds});
  const id=created.id;
  const input={id,reason:"Decisão da banca de teste"};
  try{
    await expect(student.annul(input)).rejects.toThrow();
    await expect(teacher.annul({...input,reason:" "})).rejects.toThrow();
    const results=await Promise.allSettled([teacher.annul(input),teacher.annul(input)]);
    expect(results.filter(r=>r.status==="fulfilled")).toHaveLength(1);
    const [saved]=await listManagedQuestions({search:statement,contentId:original.contentIds[0]});
    expect(saved).toMatchObject({id,status:"inactive",answer:true,annulment:input.reason});
    expect(saved.contentIds).toEqual(created.contentIds);
    expect((await listStudyQuestions(root.id,true)).questions.some(q=>q.id===id)).toBe(false);
    expect((await db.select().from(questionChangelog).where(eq(questionChangelog.questionId,id)))
      .filter(item=>item.changedField==="annulment")).toHaveLength(1);
    expect((await db.select().from(questions).where(eq(questions.id,id)))[0].answerJson).toEqual("true");
  }finally{
    await teacher.remove({id});
  }
});
