import { normalizeStudySearch } from "./studyLibraryFilters";

export type PublishedStudyContent = {
  id: number;
  title: string;
  disciplineName: string;
  cardText: string | null;
  description: string | null;
  objective: string | null;
  progress: { status: "started" | "completed" } | null;
};

export type PublishedContentFilter = {
  search: string;
  discipline: string;
  contentId: string;
  status: "all" | "in-progress" | "completed" | "not-started";
};

export function filterPublishedStudyContents<T extends PublishedStudyContent>(
  contents: T[],
  filters: PublishedContentFilter,
  legacyCompletedIds: Set<number> = new Set(),
): T[] {
  const terms = normalizeStudySearch(filters.search).split(/\s+/);
  return contents.filter(content => {
    const completed = content.progress?.status === "completed" || legacyCompletedIds.has(content.id);
    const started = content.progress?.status === "started" && !completed;
    if (filters.discipline !== "all" && content.disciplineName !== filters.discipline) return false;
    if (filters.contentId !== "all" && String(content.id) !== filters.contentId) return false;
    if (filters.status === "completed" && !completed) return false;
    if (filters.status === "in-progress" && !started) return false;
    if (filters.status === "not-started" && (completed || started)) return false;
    const text = normalizeStudySearch([content.title, content.disciplineName, content.cardText, content.description, content.objective].join(" "));
    return terms.every(term=>text.includes(term));
  });
}

type TrackedLesson = {id:number; progress?:{status:string}|null; readingPeak?:number};

export function lessonStage(item:TrackedLesson, peak = item.readingPeak ?? 0) {
  if(item.progress?.status==="completed") return "completed";
  if(peak>=.8) return "studied";
  if(peak>0) return "started";
  return item.progress ? "opened" : "untouched";
}
export const stageLabels = {untouched:"Não aberta",opened:"Aberta",started:"Iniciada",studied:"Estudada",completed:"Concluída"};
export function lessonSummary(items:TrackedLesson[]) {
  const counts={untouched:0,opened:0,started:0,studied:0,completed:0};
  for(const item of items) counts[lessonStage(item)]++;
  return {...counts,total:items.length,allDone:items.length>0 && counts.completed===items.length};
}

// Mantém o título original no cadastro e no índice de busca.
export function lessonHeading(title:string) {
  const parts=title.trim().replace(/(\b(?:aula|parte|módulo|capítulo|unidade)\s+\d+(?:\.\d+)*):\s+/gi,"$1 - ").split(/\s+[-–—]\s+/);
  const segment=/^(?:m[oó]dulo|aula|parte|cap[ií]tulo|unidade)\s+\d+(?:\.\d+)*$/i;
  const first=parts.findIndex(s=>segment.test(s));
  let end=first;
  if(first>=0) while(end<parts.length-1 && segment.test(parts[end])) end++;
  else end=/^[A-ZÀ-Ü]{2,10}\s+\d+(?:\.\d+)*(?:\s*·\s*\d+)?$/u.test(parts[0])&&parts.length>1?1:0;
  if (!end) return {context:"",subject:title};
  const key=(s:string)=>normalizeStudySearch(s).replace(/\b0+(?=\d)/g,"");
  const labels=parts.slice(0,end).filter((s,i,a)=>a.findIndex(v=>key(v)===key(s))===i);
  const subject=parts.slice(end).filter((s,i,a)=>i===0||s.toLowerCase()!==a[i-1].toLowerCase()).join(" – ");
  if(segment.test(subject) && labels.some(s=>key(s)===key(subject))){
    return {context:labels.slice(0,-1).join(" · "), subject:labels[labels.length-1]};
  }
  return {context:labels.join(" · "),subject};
}

export function lessonLabel(title:string){
  const {context,subject}=lessonHeading(title);
  return context ? [context,subject].join(" · ") : subject;
}
