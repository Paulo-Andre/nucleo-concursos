import { and, desc, eq, like } from "drizzle-orm";
import { z } from "zod";
import { studyNotes } from "../drizzle/schema";
import { getDb, getStudyCourseProgress, listStudyQuestions } from "./db";

// Os cadernos seguem o mesmo armazenamento privado dos cartões do treinador.
// Guardar apenas IDs permite revogar o acesso sem reescrever os cadernos.
export const notebookSchema = z.object({
  name: z.string().trim().min(1).max(60),
  questionIds: z.array(z.number().int().positive()).min(1).max(2500),
  courseId: z.string().trim().min(1).max(80),
});
type Notebook = z.infer<typeof notebookSchema>;

async function availableIds(userId:number,courseId:string,isAdmin:boolean) {
  const progress = await getStudyCourseProgress(userId,courseId,isAdmin);
  const contents = new Set(progress.contents.map(item=>item.id));
  const bank = await listStudyQuestions(userId,isAdmin);
  return new Set(bank.questions.filter(q=>q.contentIds.some(id=>contents.has(id))).map(q=>q.id));
}

export async function listNotebooks(userId:number, courseId:string, isAdmin:boolean) {
  const db = await getDb();
  if(!db) throw new Error("Banco indisponível");
  const allowed = await availableIds(userId,courseId,isAdmin);
  const rows = await db.select().from(studyNotes).where(and(eq(studyNotes.userId,userId),
    like(studyNotes.moduleId,"book:%"))).orderBy(desc(studyNotes.id));
  return rows.flatMap(row=>{
    let value:unknown;
    try { value=JSON.parse(row.content); } catch { return []; }
    const result = notebookSchema.safeParse(value);
    if(!result.success || result.data.courseId!==courseId) return [];
    return [{id:row.id,name:result.data.name,questionIds:result.data.questionIds.filter(id=>allowed.has(id))}];
  });
}

export async function createNotebook(userId:number, input:Notebook, isAdmin:boolean) {
  const db=await getDb();
  if(!db) throw new Error("Banco indisponível");
  const allowed=await availableIds(userId,input.courseId,isAdmin);
  const questionIds=Array.from(new Set(input.questionIds));
  if(questionIds.some(id=>!allowed.has(id))) throw new Error("Uma das questões não está disponível neste curso.");
  const moduleId="book:"+crypto.randomUUID();
  await db.insert(studyNotes).values({userId,moduleId,content:JSON.stringify({...input,questionIds})});
  return {name:input.name};
}
