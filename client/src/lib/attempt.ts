import type { StudyQuestion } from "@/data/pfStudyData";

export type SimulationQuestion = Omit<StudyQuestion, "answer"> & { answer: boolean | string; questionType: "certo_errado" | "multipla_escolha"; options: string[]; passage?: string | null; banca?: string | null; year?: number | null; persistentQuestionId?: number };
export type Attempt = { questions: SimulationQuestion[]; index: number; answers: Record<string, boolean | string>; startedAt: number; exam?: boolean; mastery?: boolean; activeMs?: number[]; crossed?:string[]; marks?: string[] };

// Detecta edições entre sessões. A autorização e a correção continuam no servidor.
function revision(q: SimulationQuestion) {
  const text = JSON.stringify([q.questionType,q.passage,q.statement,q.options]);
  let hash = 2166136261;
  for (let i=0;i<text.length;i++) hash = Math.imul(hash ^ text.charCodeAt(i),16777619);
  return hash >>> 0;
}

// Salvar só referências e índices de alternativas. O conteúdo depende da matrícula atual.
export function serializeAttempt(attempt: Attempt) {
  const {questions, answers, ...state} = attempt;
  return JSON.stringify({...state, entries: questions.map(q=>({
    id:q.id, version:revision(q), option: typeof answers[q.id] === "string" ? q.options.indexOf(answers[q.id] as string) : answers[q.id],
  }))});
}

export function restoreAttempt(raw: string, bank: SimulationQuestion[]): Attempt | null {
  try {
    const {entries,startedAt,index,exam,marks,crossed,mastery,activeMs} = JSON.parse(raw);
    if (!Array.isArray(entries) || !entries.length || entries.length > 250 ||
        !Number.isInteger(index) || index < 0 || index >= entries.length ||
        !Number.isSafeInteger(startedAt) || startedAt > Date.now() || startedAt < Date.now() - 7*86400000) return null;
    if (activeMs !== undefined && (!Array.isArray(activeMs) || activeMs.length !== entries.length ||
        activeMs.some(value=>!Number.isSafeInteger(value)||value<0||value>604800000))) return null;
    const byId = new Map(bank.map(q=>[q.id,q]));
    const questions: SimulationQuestion[] = [];
    const answers: Attempt["answers"] = {};
    for (const {id,option,version} of entries) {
      const question = byId.get(id);
      if (!question || version !== revision(question)) return null;
      byId.delete(id);
      questions.push(question);
      if (option === undefined) continue;
      if (question.questionType === "multipla_escolha") {
        if (!Number.isInteger(option) || !question.options[option]) return null;
        answers[id] = question.options[option];
      } else if (typeof option === "boolean") answers[id] = option;
      else return null;
    }
    if(mastery===true && (exam!==true || questions.length>5 || questions.some(q=>
      q.subject!==questions[0].subject || q.discipline!==questions[0].discipline)))return null;
    const saved=new Set(Array.isArray(crossed)?crossed:[]);
    const valid=questions.flatMap(q=>(q.questionType==="multipla_escolha"?q.options:[true,false])
      .flatMap((option,i)=>answers[q.id]!==option&&saved.has(q.id+":"+i)?[q.id+":"+i]:[]));
    return {questions,answers,...(valid.length?{crossed:valid}:{}),...(activeMs?{activeMs}:{}),index,startedAt,exam:exam===true,...(mastery===true?{mastery:true}:{}),marks:questions.filter(q=>Array.isArray(marks)&&marks.includes(q.id)).map(q=>q.id)};
  } catch { return null; }
}

// Recuperação explícita de treino comum. A prova de domínio não admite alterar a composição.
export function recoverAvailableAttempt(raw:string,bank:SimulationQuestion[]){
  try{
    const state=JSON.parse(raw);
    const {entries,index,activeMs}=state;
    if(state.mastery||!Array.isArray(entries)||entries.length>250||!Number.isInteger(index)||
      index<0||index>=entries.length||new Set(entries.map(item=>item.id)).size!==entries.length||
      (activeMs!==undefined&&(!Array.isArray(activeMs)||activeMs.length!==entries.length)))return null;
    const available=new Map(bank.map(q=>[q.id,revision(q)]));
    const keep:number[]=[];
    entries.forEach(({id,version},i)=>{
      if(available.has(id)&&available.get(id)===version)keep.push(i);
    });
    const removed=entries.length-keep.length;
    if(!removed||!keep.length)return null;
    const attempt=restoreAttempt(JSON.stringify({...state,
      entries:keep.map(i=>entries[i]),activeMs:activeMs&&keep.map(i=>activeMs[i]),
      index:Math.min(keep.length-1,keep.filter(i=>i<index).length),
    }),bank);
    return attempt?{attempt,removed}:null;
  }catch{return null;}
}
