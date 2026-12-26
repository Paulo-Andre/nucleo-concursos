import {eq} from "drizzle-orm";
import {expect,it} from "vitest";
import {contents,courseDisciplines,courseEnrollments,disciplineContents,disciplines} from "../drizzle/schema";
import {canAccessStoredContentPdf,getDb,getUserByUsername} from "./db";

it.skipIf(!process.env.DATABASE_URL?.endsWith("/nucleo_qa"))("autoriza PDF apenas com matrícula e vínculo publicado com consulta agrupada de conteúdo",async()=>{
  const db=await getDb();
  const root=await getUserByUsername("paulo");
  const student=await getUserByUsername("qa-aluno-desktop");
  const other=await getUserByUsername("qa-aluno-mobile");
  if(!db||!root||!student||!other)throw Error("Seed de conta isolada necessário");
  const tag=crypto.randomUUID();
  const courseId="qa-pdf-"+tag.slice(0,32);
  const url=`/manus-storage/content-pdfs/${root.id}/${tag}_abcdef12.pdf`;
  let disciplineId=0,contentId=0;
  try{
    const d=await db.insert(disciplines).values({name:"Acesso PDF "+tag,shortName:"pdf"+tag.slice(0,8),status:"published",createdByUserId:root.id,updatedByUserId:root.id});
    disciplineId=Number(d[0].insertId);
    const c=await db.insert(contents).values({title:"Aula PDF "+tag,body:"Conteúdo sintético",materialUrl:url,status:"published",createdByUserId:root.id,updatedByUserId:root.id});
    contentId=Number(c[0].insertId);
    await db.insert(courseDisciplines).values({courseId,disciplineId,linkedByUserId:root.id});
    await db.insert(disciplineContents).values({disciplineId,contentId,linkedByUserId:root.id});
    await db.insert(courseEnrollments).values({userId:student.id,courseId,startAt:new Date(Date.now()-60000),expiresAt:new Date(Date.now()+3600000),createdByUserId:root.id});
    const cases = [
      {userId:student.id, path:url, allowed:true},
      {userId:other.id, path:url, allowed:false},
      {userId:student.id, path:url+"-other", allowed:false},
    ];
    const start = performance.now();
    for (let round = 0; round < 10; round++) {
      const results = await Promise.all(cases.map(c => canAccessStoredContentPdf(c.userId,c.path)));
      expect(results).toEqual(cases.map(c => c.allowed));
    }
    console.info("30 verificações de PDF em trios concorrentes (ms)", Math.round(performance.now()-start));
  }finally{
    await db.delete(courseEnrollments).where(eq(courseEnrollments.courseId,courseId));
    if(contentId)await db.delete(disciplineContents).where(eq(disciplineContents.contentId,contentId));
    await db.delete(courseDisciplines).where(eq(courseDisciplines.courseId,courseId));
    if(contentId)await db.delete(contents).where(eq(contents.id,contentId));
    if(disciplineId)await db.delete(disciplines).where(eq(disciplines.id,disciplineId));
  }
});
