import {eq} from "drizzle-orm";
import {contents,questionContentLinks,questions} from "../drizzle/schema";
import {getDb} from "./db";

type Item=Pick<typeof questions.$inferSelect,"id"|"statement"|"passage"|"optionsJson"|"answerJson"|"explanation">&{
  status:string; questionType:string;
};
const parse=(raw:string|null)=>{try{return JSON.parse(raw??"null");}catch{return null;}};
const clean=(text:string)=>text.trim().toLocaleLowerCase("pt-BR").replace(/\s+/gu," ");
export function inspectQuestions(rows:Item[],linked:Map<number,boolean>){
  const exact=new Map<string,number>();
  const candidates=new Map<string,{id:number;words:Set<string>}[]>();
  return rows.flatMap(q=>{
    if(q.status==="inactive")return [];
    const reasons:string[]=[];
    const options=parse(q.optionsJson);
    const answer=parse(q.answerJson);
    const valid=q.questionType==="certo_errado"?typeof answer==="boolean":
      Array.isArray(options)&&options.length>=2&&typeof answer==="string"&&answer.trim()&&options.includes(answer);
    if(!valid)reasons.push("Verificar gabarito");
    if(!q.explanation?.trim())reasons.push("Sem comentário");
    if(!linked.has(q.id))reasons.push("Sem vínculo");
    else if(!linked.get(q.id))reasons.push("Vínculo indisponível");
    const statement=clean(q.statement);
    const context=JSON.stringify([q.questionType,clean(q.passage??""),options]);
    const key=JSON.stringify([context,statement]);
    const duplicate=exact.get(key);
    if(duplicate)reasons.push("Duplicata de #"+duplicate);
    else{
      exact.set(key,q.id);
      // Limite por prefixo para evitar comparação quadrática do banco inteiro.
      const tokens=statement.split(/\s+/);
      if(tokens.length>=10){
        const bucket=context+"|"+tokens.slice(0,3).join(" ");
        const group=candidates.get(bucket)??[];
        const words=new Set(tokens);
        for(const other of group){
          let common=0;
          for(const word of words)if(other.words.has(word))common++;
          if(common/(words.size+other.words.size-common)>=.85){
            reasons.push("Semelhante a #"+other.id);break;
          }
        }
        if(group.length>=32)group.shift();
        group.push({id:q.id,words});
        candidates.set(bucket,group);
      }
    }
    return reasons.length?[{id:q.id,status:q.status,reasons,excerpt:q.statement.slice(0,135)}]:[];
  });
}

export async function questionAudit(offset:number){
  const db=await getDb();
  if(!db)throw Error("Banco indisponível");
  const rows=await db.select({
    id:questions.id,status:questions.status,statement:questions.statement,passage:questions.passage,
    optionsJson:questions.optionsJson,questionType:questions.questionType,answerJson:questions.answerJson,explanation:questions.explanation,
  }).from(questions).orderBy(questions.id);
  const links=await db.select({id:questionContentLinks.questionId,status:contents.status}).from(questionContentLinks)
    .leftJoin(contents,eq(contents.id,questionContentLinks.contentId));
  const linked=new Map<number,boolean>();
  for(const link of links)linked.set(link.id,!!linked.get(link.id)||link.status==="published");
  const issues=inspectQuestions(rows,linked);
  return {total:issues.length,items:issues.slice(offset,offset+15)};
}
