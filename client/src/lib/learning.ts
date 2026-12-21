import { brazilStudyDayKey } from "@shared/brazilStudyDay";
import type { AnswerRecord } from "./studyEngine";

export type StudyItem = {
  id: string; discipline: string; subject: string; statement: string; source?: string;
  difficulty: string; questionType: string; passage?: string | null;
  banca?: string | null; year?: number | null;
};

export const questionKey = (id: string) => /^\d+$/.test(id) ? "central-" + id : id;
const day = 86_400_000;
export function examDays(date: string, today: string) {
  const valid = (value: string) => /^\d{4}-\d\d-\d\d$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
  return valid(date) && valid(today) ? (Date.parse(date) - Date.parse(today)) / day : null;
}

const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export type Filters = Partial<Record<"text" | "discipline" | "subject" | "difficulty" | "questionType" | "banca" | "year", string>>;
export function matchQuestions<T extends StudyItem>(questions: T[], filters: Filters) {
  const terms = normalize(filters.text ?? "").trim().split(/\s+/);
  return questions.filter(q => {
    if (Object.entries(filters).some(([key, value]) =>
      key !== "text" && value && String(q[key as keyof StudyItem]) !== value)) return false;
    const text = normalize([q.discipline, q.subject, q.statement, q.passage, q.source].join(" "));
    return terms.every(term => text.includes(term));
  });
}

// Uma questão fornece um voto, mesmo se o aluno a repetir várias vezes.
function latestAnswers(answers: AnswerRecord[]) {
  const latest = new Map<string, AnswerRecord>();
  for (const answer of answers) {
    const id = questionKey(answer.questionId);
    const previous = latest.get(id);
    if (Number.isFinite(Date.parse(answer.answeredAt)) && (!previous || previous.answeredAt <= answer.answeredAt))
      latest.set(id, answer);
  }
  return latest;
}

// O diagnóstico não depende de o aluno ter estudado o assunto antes.
export function masterySession<T extends StudyItem>(
  bank: T[], topic: Pick<StudyItem, "subject" | "discipline">, answers: AnswerRecord[],
) {
  const latest = latestAnswers(answers);
  const unique = new Map<string,T>();
  for(const item of bank){
    if(item.subject!==topic.subject || item.discipline!==topic.discipline)continue;
    const id=questionKey(item.id);
    if(!unique.has(id))unique.set(id,item);
  }
  // Erros ainda não corrigidos, itens inéditos e, por fim, acertos mais antigos.
  const priority=(answer?:AnswerRecord)=>!answer?1:answer.correct?2:0;
  return [...unique.entries()].sort(([a],[b])=>{
    const left=latest.get(a), right=latest.get(b);
    return priority(left)-priority(right) ||
      (left && right ? Date.parse(left.answeredAt)-Date.parse(right.answeredAt) : 0);
  }).slice(0,5).map(([,q])=>q);
}

export function analyzeTopics(questions: StudyItem[], answers: AnswerRecord[], now = Date.now()) {
  const latest = latestAnswers(answers);
  const topics = new Map<string, StudyItem[]>();
  const seen = new Set<string>();
  for (const question of questions) {
    const id = questionKey(question.id);
    if (seen.has(id)) continue;
    seen.add(id);
    const key = JSON.stringify([question.discipline, question.subject]);
    const items = topics.get(key) ?? [];
    items.push(question);
    topics.set(key, items);
  }
  return Array.from(topics, ([key, items]) => {
    const { subject, discipline } = items[0];
    const attempts = items.flatMap(item => latest.get(questionKey(item.id)) ?? []);
    const total = attempts.length;
    const correct = attempts.filter(item => item.correct).length;
    const days = new Set(attempts.map(item => brazilStudyDayKey(new Date(item.answeredAt)))).size;
    const age = total ? Math.floor((now - Math.max(...attempts.map(item => Date.parse(item.answeredAt)))) / day) : 0;
    const score = total ? correct / total : 0;
    const overdue = total > 0 && age >= (score >= .8 ? 14 : score >= .6 ? 7 : 2);
    const level = !total ? "Não iniciado" : overdue ? "Necessita revisão"
      : total < 3 ? "Inicial" : score < .6 ? "Em desenvolvimento"
      : total < 5 || score < .8 ? "Intermediário"
      : total >= 10 && days >= 3 && score >= .9 ? "Domínio consolidado" : "Avançado";
    const priority = overdue ? 3 : !total ? 1 : 2 * (1 - score) + 1 / (1 + total);
    const reason = overdue ? "Última prática há " + age + " dias" : !total ? "Ainda sem respostas"
      : correct + (correct === 1 ? " acerto em " : " acertos em ") + total + (total === 1 ? " questão" : " questões distintas");
    return { key, subject, discipline, total, correct, days, level, priority, reason, items };
  }).sort((a,b) => b.priority - a.priority || a.subject.localeCompare(b.subject, "pt-BR"));
}
export type Topic = ReturnType<typeof analyzeTopics>[number];

export function planSession(topics: Topic[], minutes: number) {
  if (!Number.isFinite(minutes) || minutes < 1) return [];
  const selected = topics.slice(0, Math.min(4, Math.max(1, Math.floor(minutes / 12))));
  return selected.map((topic, index) => ({
    topic,
    minutes: Math.floor(minutes / selected.length) + Number(index < minutes % selected.length),
    activity: !topic.total ? "Diagnóstico" : topic.correct < topic.total ? "Refazer erros" : "Revisão",
  }));
}

export function missionProgress(answers:AnswerRecord[],today:string) {
  const days = new Set<string>();
  const ids = new Set<string>();
  for(const answer of answers){
    if(!Number.isFinite(Date.parse(answer.answeredAt)))continue;
    const date = brazilStudyDayKey(new Date(answer.answeredAt));
    const delta = examDays(today,date);
    if(delta!==null && delta>=0 && delta<7) days.add(date);
    if(date===today) ids.add(questionKey(answer.questionId));
  }
  return {activeDays:days.size,count:ids.size};
}

// Alterna assuntos dentro dos filtros e só usa a última resposta de cada questão.
export function adaptiveSession<T extends StudyItem>(questions:T[],answers:AnswerRecord[],count:number,now=Date.now()) {
  const last = new Map<string,AnswerRecord>();
  for (const answer of answers) {
    const id=questionKey(answer.questionId);
    const time=Date.parse(answer.answeredAt);
    if(Number.isFinite(time) && time>=(last.has(id)?Date.parse(last.get(id)!.answeredAt):0)) last.set(id,answer);
  }
  const bank=new Map(questions.map(q=>[q.id,q]));
  const groups=analyzeTopics([...bank.values()],answers,now).map(topic=>{
    const target=topic.total<3 || topic.correct/topic.total<.6 ? 0 : topic.correct/topic.total<.85 ? 1 : 2;
    const rank=(q:StudyItem)=>{
      const answer=last.get(questionKey(q.id));
      const level=["Fácil","Médio","Difícil"].indexOf(q.difficulty);
      return (answer ? answer.correct ? 6 : 0 : 3)+Math.abs(Math.max(0,level)-target);
    };
    return topic.items.sort((a,b)=>rank(a)-rank(b));
  });
  const selected:T[]=[];
  for(let round=0;selected.length<Math.min(count,bank.size,250);round++){
    for(const group of groups){
      if(group[round]) selected.push(bank.get(group[round].id)!);
      if(selected.length>=Math.min(count,250)) break;
    }
  }
  return selected;
}
