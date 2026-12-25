import {z} from "zod";
import {and,eq} from "drizzle-orm";
import {TRPCError} from "@trpc/server";
import {studyNotes} from "../drizzle/schema";
import {assertStudyContentAvailable,getDb,getNote} from "./db";
import {settingKey} from "./studySettings";

export const readerInput=z.object({
  contentId:z.number().int().positive(),owner:z.number().int().positive(),
  resource:z.string().regex(/^(text|pdf-[a-z0-9]{1,8}|video-[a-z0-9]{1,8})$/),
});
type Input=z.infer<typeof readerInput>&{courseId:string};
const fraction=z.number().min(0).max(1);
const text=z.object({
  progress:fraction,peak:fraction.default(0),
  bookmarks:z.array(fraction).max(50),
  marks:z.array(z.object({
    start:z.number().int().nonnegative(),end:z.number().int().positive(),hash:z.number().int().min(0).max(4294967295),
  }).strict().refine(m=>m.end>m.start&&m.end-m.start<=3000)).max(100),
}).strict();
const video=z.number().int().min(0).max(86400);
const page=z.number().int().min(1).max(9999);
const pdf=z.object({
  page,zoom:z.number().refine(n=>[75,100,125,150,200].includes(n)),
  recent:z.array(page).max(10),marks:z.array(page).max(9999),
  notes:z.array(z.object({page,title:z.string().max(120),quote:z.string().max(2000)}).strict()).optional(),
}).strict();

async function key(userId:number,input:Input,admin:boolean){
  if(input.owner!==userId)throw new TRPCError({code:"FORBIDDEN"});
  await assertStudyContentAvailable(userId,input.courseId,input.contentId,admin);
  return settingKey(input.courseId,"reader:"+input.contentId+":"+input.resource);
}
export async function getReading(userId:number,input:Input,admin:boolean){
  return (await getNote(userId,await key(userId,input,admin)))?.content??null;
}
export async function saveReading(userId:number,input:Input&{value:string;expected:string|null},admin:boolean){
  const moduleId=await key(userId,input,admin);
  const db=await getDb();
  if(!db)throw Error("Banco indisponível");
  const raw=JSON.parse(input.value);
  const value=JSON.stringify(input.resource==="text"?text.parse(raw):input.resource.startsWith("video-")?video.parse(raw):pdf.parse(raw));
  if(Buffer.byteLength(value)>60000)throw new TRPCError({code:"PAYLOAD_TOO_LARGE"});
  return db.transaction(async tx=>{
    const where=and(eq(studyNotes.userId,userId),eq(studyNotes.moduleId,moduleId));
    if(input.expected===null){
      await tx.insert(studyNotes).values({userId,moduleId,content:value}).onDuplicateKeyUpdate({set:{userId}});
    }
    const [row]=await tx.select({content:studyNotes.content}).from(studyNotes).where(where).for("update");
    if(!row || (row.content!==input.expected && row.content!==value))
      throw new TRPCError({code:"CONFLICT",message:"Leitura alterada em outra sessão."});
    let content=value;
    if(input.resource==="text"){
      const next=text.parse(raw);
      next.peak=Math.max(next.progress,next.peak,text.parse(JSON.parse(row.content)).peak);
      content=JSON.stringify(next);
    }
    if(row.content!==content)await tx.update(studyNotes).set({content}).where(where);
    return content;
  });
}
