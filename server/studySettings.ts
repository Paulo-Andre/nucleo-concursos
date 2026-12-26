import {scoreVersions} from "../shared/scoreVersions";
import {TRPCError} from "@trpc/server";
import {readStudyWeek} from "../shared/studyWeek";
import {settingKey} from "./settingKey";
export {settingKey};
import {and,eq,inArray} from "drizzle-orm";
import {z} from "zod";
import {studyNotes} from "../drizzle/schema";
import {assertStudyCourseAccess,getDb} from "./db";

const fields=["goal","minutes","dailyMinutes","exam","favorites","weekdays","week","links","focus","scores","readerStyle","focusState","attempt"] as const;
type Field=typeof fields[number];
const links=z.array(z.tuple([z.string().regex(/^[^|]+[|][^|]+$/),z.number().int().min(0).max(2147483647)]));
const sessions=z.array(z.object({minutes:z.union([z.literal(15),z.literal(25),z.literal(40),z.literal(60)]),at:z.number().int().positive()}).strict()).max(100);
function matches(schema:z.ZodType,value:string){
  try{return Buffer.byteLength(value)<=60000&&schema.safeParse(JSON.parse(value)).success;}catch{return false;}
}
const questionRef=z.string().regex(/^[a-zA-Z0-9._:-]{1,100}$/);
const attemptSchema=z.object({
  startedAt:z.number().int().positive(), index:z.number().int().nonnegative(),
  exam:z.boolean().optional(), mastery:z.boolean().optional(),
  entries:z.array(z.object({
    id:questionRef,version:z.number().int().min(0).max(4294967295),
    option:z.union([z.boolean(),z.number().int().nonnegative()]).optional(),
  }).strict()).min(1).max(250),
  marks:z.array(questionRef).max(250).optional(),
  crossed:z.array(z.string().regex(/^[a-zA-Z0-9._:-]{1,100}:\d+$/)).max(2500).optional(),
  activeMs:z.array(z.number().int().min(0).max(604800000)).max(250).optional(),
}).strict().refine(a=>a.index<a.entries.length&&new Set(a.entries.map(e=>e.id)).size===a.entries.length&&
  (!a.activeMs||a.activeMs.length===a.entries.length));
const valid:Record<Field,(value:string)=>boolean>={
  attempt:value=>value===""||matches(attemptSchema,value),
  readerStyle:value=>matches(z.object({
    size:z.number().refine(n=>[16,18,20,22,24,28].includes(n)),
    leading:z.number().refine(n=>[1.5,1.8,2,2.3].includes(n)),paper:z.boolean(),
  }).strict(),value),
  scores:value=>matches(scoreVersions,value),
  links:value=>matches(links,value),
  focus:value=>matches(sessions,value),
  weekdays:value=>/^[0-6]{1,7}$/.test(value)&&new Set(value).size===value.length,
  week:value=>!value||!!readStudyWeek(value),
  goal:value=>["5","10","20","30","50"].includes(value),
  minutes:value=>["15","30","45","60","90"].includes(value),
  dailyMinutes:value=>["15","30","45","60","90","120"].includes(value),
  exam:value=>!value||(/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().startsWith(value)),
  favorites:value=>value===""||value.split(",").every(id=>/^[a-zA-Z0-9._:-]{1,100}$/.test(id)),
  focusState:value=>matches(z.object({minutes:z.union([z.literal(15),z.literal(25),z.literal(40),z.literal(60)]),remaining:z.number().int().min(0).max(3600),deadline:z.number().int().positive().nullable(),paused:z.boolean().optional(),history:sessions,updatedAt:z.number().int().positive()}).strict(),value),
};
export const preferenceInput=z.object({field:z.enum(fields),value:z.string().max(48000),expected:z.string().max(48000).nullable().optional()});
export async function loadPreferences(userId:number,courseId:string,admin:boolean){
  await assertStudyCourseAccess(userId,courseId,admin);
  const db=await getDb();
  if(!db)throw Error("Banco indisponível");
  const keys=new Map(fields.map(field=>[settingKey(courseId,field),field]));
  const data=await db.select({key:studyNotes.moduleId,value:studyNotes.content}).from(studyNotes)
    .where(and(eq(studyNotes.userId,userId),inArray(studyNotes.moduleId,[...keys.keys()])));
  const result:Partial<Record<Field,string>>={};
  for(const row of data){
    const field=keys.get(row.key);
    if(field&&valid[field](row.value))result[field]=row.value;
  }
  return result;
}
export async function setPreference(userId:number,input:z.infer<typeof preferenceInput>&{courseId:string},admin:boolean){
  const {courseId,field,value}=input;
  await assertStudyCourseAccess(userId,courseId,admin);
  if(field==="attempt"&&input.expected===undefined)throw Error("Confira o rascunho atual antes de salvar.");
  if(!valid[field](value))throw Error("Valor inválido para a preferência.");
  const db=await getDb();
  if(!db)throw Error("Banco indisponível");
  const moduleId=settingKey(courseId,field);
  return db.transaction(async tx=>{
    // A chave única serializa inclusive duas primeiras gravações simultâneas.
    await tx.insert(studyNotes).values({userId,moduleId,content:value})
      .onDuplicateKeyUpdate({set:{userId}});
    const where=and(eq(studyNotes.userId,userId),eq(studyNotes.moduleId,moduleId));
    const [row]=await tx.select().from(studyNotes).where(where).for("update");
    let content=value;
    if(field==="focus"){
      const now=Date.now();
      const incoming=sessions.parse(JSON.parse(value));
      if(incoming.some(item=>item.at>now+60000))throw Error("Sessão futura");
      const merged=new Map([...incoming,...sessions.parse(JSON.parse(row.content))].map(item=>[item.at,item]));
      content=JSON.stringify([...merged.values()].filter(item=>item.at>=now-30*86400000)
        .sort((a,b)=>a.at-b.at).slice(-100));
    }else if(input.expected!==undefined&&row.content!==value&&row.content!==input.expected){
      throw new TRPCError({code:"CONFLICT",message:"Alteração em outro dispositivo."});
    }
    if(content!==row.content)await tx.update(studyNotes).set({content}).where(where);
    return {field,value:content};
  });
}
