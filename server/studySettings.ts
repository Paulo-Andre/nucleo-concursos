import {readStudyWeek} from "../shared/studyWeek";
import {createHash} from "node:crypto";
import {and,eq,inArray} from "drizzle-orm";
import {z} from "zod";
import {studyNotes} from "../drizzle/schema";
import {assertStudyCourseAccess,getDb} from "./db";

const fields=["goal","minutes","dailyMinutes","exam","favorites","weekdays","week"] as const;
type Field=typeof fields[number];
export const settingKey=(courseId:string,field:string)=>
  "prefs:"+createHash("sha256").update(JSON.stringify([courseId,field])).digest("hex");
const valid:Record<Field,(value:string)=>boolean>={
  weekdays:value=>/^[0-6]{1,7}$/.test(value)&&new Set(value).size===value.length,
  week:value=>!value||!!readStudyWeek(value),
  goal:value=>["5","10","20","30","50"].includes(value),
  minutes:value=>["15","30","45","60","90"].includes(value),
  dailyMinutes:value=>["15","30","45","60","90","120"].includes(value),
  exam:value=>!value||(/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().startsWith(value)),
  favorites:value=>value===""||value.split(",").every(id=>/^[a-zA-Z0-9._:-]{1,100}$/.test(id)),
};
export const preferenceInput=z.object({field:z.enum(fields),value:z.string().max(48000)});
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
  if(!valid[field](value))throw Error("Valor inválido para a preferência.");
  const db=await getDb();
  if(!db)throw Error("Banco indisponível");
  await db.insert(studyNotes).values({userId,moduleId:settingKey(courseId,field),content:value})
    .onDuplicateKeyUpdate({set:{content:value}});
  return {field,value};
}
