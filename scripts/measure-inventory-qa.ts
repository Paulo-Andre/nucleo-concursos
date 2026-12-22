// Índices de QA com tamanho superior a um lote de vínculos. Exclusivo da base descartável.
import {randomUUID} from "node:crypto";
import {performance} from "node:perf_hooks";
import {like} from "drizzle-orm";
import {questions,contents} from "../drizzle/schema";
import {getDb,getUserByUsername,contentInventory,questionInventory,listManagedContents,listManagedQuestions} from "../server/db";
import assert from "node:assert/strict";

async function run(){
  const target=new URL(process.env.DATABASE_URL??"");
  if(process.env.NODE_ENV!=="test"||target.hostname!=="127.0.0.1"||target.pathname!=="/nucleo_qa"||
    target.username!=="qa"||process.env.QA_DISPOSABLE!=="1")throw Error("Requer base de QA descartável.");
  const db=(await getDb())!;
  const actor=(await getUserByUsername("paulo"))!;
  const author={createdByUserId:actor.id,updatedByUserId:actor.id};
  const tag="qa-"+randomUUID()+"-";
  const count=2100;
  const batch=100;
  const size=(value:unknown)=>Buffer.byteLength(JSON.stringify(value));
  try{
    for(let start=0;start<count;start+=batch){
      const labels=Array.from({length:batch},(_,i)=>tag+(start+i));
      await db.insert(contents).values(labels.map(title=>({...author,title,body:"Leitura ".repeat(1000)})));
      await db.insert(questions).values(labels.map(label=>({...author,answerJson:"true",statement:label+" Exemplo".repeat(200)})));
    }
    const start=performance.now();
    const lessons=(await contentInventory()).filter(l=>l.title.startsWith(tag));
    const mid=performance.now();
    const items=await questionInventory({search:tag});
    const end=performance.now();
    assert.equal(lessons.length,count);
    assert.equal(items.length,count);
    const lessonIds=lessons.slice(1000,1012).map(l=>l.id);
    const questionIds=items.slice(2000,2020).map(q=>q.id);
    const lessonPage=await listManagedContents(lessonIds);
    const questionPage=await listManagedQuestions({ids:questionIds});
    assert.deepEqual(lessonPage.map(l=>l.id),lessonIds);
    assert.deepEqual(questionPage.map(q=>q.id),questionIds);
    console.log("Aulas",count,"índice em ms",(mid-start).toFixed(1),"bytes",size(lessons),"12 aulas",size(lessonPage));
    console.log("Questões",count,"índice em ms",(end-mid).toFixed(1),"bytes",size(items),"20 questões",size(questionPage));
  }finally{
    await db.delete(questions).where(like(questions.statement,tag+"%"));
    await db.delete(contents).where(like(contents.title,tag+"%"));
  }
}
run().then(()=>process.exit(0),err=>{console.error("Falha na medição",err.code??err.name);process.exit(1);});
