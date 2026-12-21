import {createHash} from "node:crypto";
import {and,desc,eq,inArray,like,lt} from "drizzle-orm";
import {studyNotes} from "../drizzle/schema";
import {parseEdition} from "../shared/edition";
import {assertStudyCourseAccess,getDb} from "./db";
import {settingKey} from "./studySettings";

const prefix=(courseId:string)=>settingKey(courseId,"editions").slice(0,32)+":";
const digest=(value:string)=>createHash("sha256").update(value).digest("hex").slice(0,40);
const key=(base:string,n:number)=>base+":"+String(n).padStart(2,"0");
const chunkSize=48000;

export async function addEdition(userId:number,input:{courseId:string;source:string;text:string},admin:boolean){
  await assertStudyCourseAccess(userId,input.courseId,admin);
  const {source}=parseEdition(input.source,input.text);
  const db=await getDb();
  if(!db)throw Error("Banco indisponível");
  // Divisão em ASCII para caber em TEXT mesmo com acentuação e pontos de código multibyte.
  const data=Buffer.from(JSON.stringify({source,text:input.text})).toString("base64");
  const id=digest(data);
  const base=prefix(input.courseId)+id;
  const count=Math.ceil(data.length/chunkSize);
  if(count>16)throw Error("O conteúdo excede o limite de sincronização.");
  const rows=Array.from({length:count+1},(_,i)=>({
    userId,moduleId:key(base,i),content:i===0?String(count):data.slice((i-1)*chunkSize,i*chunkSize),
  }));
  // Uma única inserção atômica. O reenvio do mesmo conteúdo preserva a data de criação.
  await db.insert(studyNotes).values(rows).onDuplicateKeyUpdate({set:{userId}});
  return {id};
}

export async function listEditions(userId:number,courseId:string,admin:boolean,before?:number){
  await assertStudyCourseAccess(userId,courseId,admin);
  const db=await getDb();
  if(!db)throw Error("Banco indisponível");
  const headers=await db.select().from(studyNotes)
    .where(and(eq(studyNotes.userId,userId),before?lt(studyNotes.id,before):undefined,like(studyNotes.moduleId,prefix(courseId)+"%:00")))
    .orderBy(desc(studyNotes.id)).limit(10);
  if(!headers.length)return [];
  const index=headers.map(header=>{
    const count=Number(header.content),base=header.moduleId.slice(0,-3);
    if(!Number.isInteger(count)||count<1||count>16)throw Error("Versão inválida no arquivo.");
    return {cursor:header.id,id:base.slice(-40),createdAt:header.createdAt,keys:Array.from({length:count},(_,i)=>key(base,i+1))};
  });
  const rows=await db.select({key:studyNotes.moduleId,part:studyNotes.content}).from(studyNotes)
    .where(and(eq(studyNotes.userId,userId),inArray(studyNotes.moduleId,index.flatMap(row=>row.keys))));
  const chunks=new Map(rows.map(row=>[row.key,row.part]));
  return index.map(({cursor,id,createdAt,keys})=>{
    const data=keys.map(k=>chunks.get(k)).join("");
    if(digest(data)!==id)throw Error("Versão incompleta no arquivo.");
    const {source,text}=JSON.parse(Buffer.from(data,"base64").toString()) as {source:string;text:string};
    parseEdition(source,text);
    return {cursor,id,createdAt,source,text};
  });
}
