import {trpc} from "@/lib/trpc";
import {readStudyWeek} from "@shared/studyWeek";
import {useStudyPreference} from "@/lib/useStudyPreference";
import { useMemo, useState } from "react";
import { brazilStudyDayKey } from "@shared/brazilStudyDay";
import { compareEditions, normalize, parseEdition, weeklyPlan, reschedule } from "@/lib/syllabus";
import { analyzeTopics, examDays, questionKey } from "@/lib/learning";
import type { SimulationQuestion } from "@/lib/attempt";
import type { StudyState } from "@/lib/studyEngine";
import type { EdictChecklistContent } from "@/lib/editalChecklist";
import { StudyEditalChecklist } from "./StudyEditalChecklist";

type Version = {source:string; text:string};
function readVersions(key:string):Version[] {
  try {
    const rows = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (!Array.isArray(rows)) return [];
    for(const item of rows) parseEdition(item.source,item.text);
    return rows;
  } catch { return []; }
}

export function SyllabusPanel({scope, courseId, lessons, questions, state, open, practice, reviews, review}:{
  reviews:{questionKey:string;due:boolean;reviewedAt:string|null}[]; review:()=>void;
  courseId:string; scope:string; lessons: EdictChecklistContent[]; questions: SimulationQuestion[]; state: StudyState;
  open:(id:number)=>void; practice:(items:SimulationQuestion[],exam:boolean)=>void;
}) {
  const key = scope + ":edital";
  const [versions,setVersions]=useState(()=>readVersions(key));
  const [showArchive,show]=useState(false);
  const archive=trpc.study.editions.list.useQuery({courseId},{enabled:showArchive,refetchOnWindowFocus:false});
  const send=trpc.study.editions.add.useMutation({onSuccess:async()=>{await archive.refetch();}});
  function restoreVersion(version:Version){
    const next=[{source:version.source,text:version.text},...versions];
    try{
      localStorage.setItem(key,JSON.stringify(next));
      setVersions(next);setError("");
    }catch{setError("Sem espaço para guardar esta versão no navegador.");}
  }
  const [source,setSource]=useState("");
  const [text,setText]=useState("");
  const [error,setError]=useState("");
  const [minutes,setBudget]=useStudyPreference(scope,courseId,"dailyMinutes","30");
  const budget=[15,30,45,60,90,120].includes(Number(minutes))?Number(minutes):30;
  const reviewByKey=new Map(reviews.map(item=>[questionKey(item.questionKey),item]));
  const pending=(items:{id:string}[])=>items.filter(item=>reviewByKey.get(questionKey(item.id))?.due).length;
  const [date]=useStudyPreference(scope,courseId,"exam");
  const today=brazilStudyDayKey();
  const days=examDays(date,today);
  const topics=useMemo(()=>analyzeTopics(questions,state.answers),[questions,state.answers]);
  const editions=useMemo(()=>versions.map(v=>parseEdition(v.source,v.text)),[versions]);
  const [current,previous]=editions;
  const changes=previous && compareEditions(previous,current);
  function save(){
    try {
      const edition=parseEdition(source.trim(),text.trim());
      const next=[{source:edition.source,text:text.trim()},...versions];
      localStorage.setItem(key,JSON.stringify(next));
      setVersions(next); setSource(""); setText(""); setError("");
    } catch(err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar esta versão.");
    }
  }
  const groups=Array.from(new Set(lessons.map(l=>l.disciplineName))).map(name=>{
    const list=lessons.filter(l=>l.disciplineName===name);
    const matching=topics.filter(t=>normalize(t.discipline)===normalize(name));
    const total=matching.reduce((sum,t)=>sum+t.total,0);
    const weight=current?.items.filter(t=>normalize(t.discipline)===normalize(name)).reduce((sum,t)=>sum+t.weight,0) || 1;
    return {name, weight, due:pending(matching.flatMap(topic=>topic.items)), completed:list.filter(l=>l.progress?.status==="completed").length,
      total:list.length, accuracy:total ? matching.reduce((sum,t)=>sum+t.correct,0)/total : null};
  });
  const [weekdays,setWeekdays,daySync]=useStudyPreference(scope,courseId,"weekdays","0123456");
  const [week,setWeek,weekSync]=useStudyPreference(scope,courseId,"week");
  const fixed=readStudyWeek(week);
  const draft=weeklyPlan(groups,budget,days??7).map(({index,...step})=>({...step,done:false}));
  const schedule=reschedule(fixed?.tasks??draft,fixed?.start??today,today,weekdays,days??7)
    .filter(row=>fixed||row.date);
  const busy=weekSync.loading||weekSync.saving||daySync.loading||daySync.saving;
  function pin(){
    setWeek(JSON.stringify({start:today,tasks:schedule.map(({date,initial,...step})=>step)}));
  }
  return <div className="space-y-6">
    <section className="shell-card space-y-4 p-5">
      <h2 className="font-display text-2xl font-bold">Radar de Edital Vivo</h2>
      <p className="text-sm">Registre os tópicos com a fonte oficial. O vínculo com aulas é sugerido pelo nome da disciplina e pelo título. Confira a correspondência no edital. As versões ficam neste navegador. Use o arquivo da conta para levar uma versão a outro dispositivo.</p>
      <details className="rounded-xl border p-4">
        <summary className="cursor-pointer font-bold">Registrar versão do edital</summary>
        <label className="mt-4 block">Endereço público da fonte<input type="url" value={source} onChange={e=>setSource(e.target.value)} className="filter-control" placeholder="https://"/></label>
        <label className="mt-3 block">Uma linha por tópico, no formato disciplina | assunto | peso
          <textarea value={text} onChange={e=>setText(e.target.value)} maxLength={60000} className="mt-2 block min-h-32 w-full rounded-xl border bg-card p-3" placeholder="Língua Portuguesa | Concordância | 2"/>
        </label>
        <p className="my-3 text-sm">Use pesos maiores que zero e até 100. Sem peso informado, usamos 1.</p>

        <button className="action-button" onClick={save}>Salvar versão</button>
      </details>
      {error&&<p role="alert">{error}</p>}
      <details className="rounded-xl border p-4" onToggle={e=>show(e.currentTarget.open)}>
        <summary className="cursor-pointer font-semibold">Arquivo de editais da conta</summary>
        <p className="my-3 text-sm">Últimas dez versões enviadas neste curso. Envie apenas endereços públicos, sem credenciais. Ao usar uma versão, o histórico deste navegador é mantido.</p>
        {versions.length>0&&<button className="action-button" disabled={send.isPending||archive.isLoading} onClick={()=>send.mutate({courseId,...versions[0]})}>
          {send.isPending?"Enviando…":"Enviar versão atual para a conta"}
        </button>}
        {send.isSuccess&&<p role="status">Versão disponível na conta.</p>}
        {send.isError&&<p role="alert">Não foi possível enviar. Confira a fonte e a conexão.</p>}
        {archive.isLoading&&<p role="status">Consultando arquivo…</p>}
        {archive.isError&&<button className="ghost-button" onClick={()=>void archive.refetch()}>Consultar novamente</button>}
        {archive.data?.length===0&&<p>Nenhuma versão enviada neste curso.</p>}
        {archive.data?.map(row=>{
          const active=row.source===versions[0]?.source&&row.text===versions[0]?.text;
          return <article key={row.id} className="mt-3 space-y-2 border-t pt-3">
            <a href={row.source} target="_blank" rel="noreferrer" className="break-all font-semibold underline">{row.source}</a>
            <p className="text-sm">{new Date(row.createdAt).toLocaleDateString("pt-BR")} · {row.text.split("\n").length} tópicos</p>
            <details><summary>Ver tópicos</summary><p className="max-h-60 overflow-auto whitespace-pre-wrap">{row.text}</p></details>
            <button disabled={active} className="ghost-button" onClick={()=>restoreVersion(row)}>{active?"Versão em uso":"Usar esta versão"}</button>
          </article>;
        })}
      </details>
      {editions.length>1&&<details className="rounded-xl border p-4">
        <summary className="cursor-pointer font-semibold">Histórico de versões ({editions.length})</summary>
        {editions.map((edition,i)=><details className="border-b py-3" key={i}>
          <summary>Versão {editions.length-i} · {edition.items.length} tópicos</summary>
          <a href={edition.source} target="_blank" rel="noreferrer" className="underline">Abrir fonte</a>
          <ol>{edition.items.map(item=><li key={item.key}>{item.discipline} · {item.subject} · peso {item.weight}</li>)}</ol>
        </details>)}
      </details>}
      {current && <>
        <a className="text-primary underline" href={current.source} target="_blank" rel="noreferrer">Consultar fonte da versão {versions.length}</a>
        {changes && <div className="rounded-xl bg-secondary p-4 text-secondary-foreground">
          <a className="underline" href={previous.source} target="_blank" rel="noreferrer">Comparação com a versão anterior</a>
          {Object.entries({Inclusões:changes.added,Remoções:changes.removed,"Pesos alterados":changes.changed}).map(([label,list])=>
            <details key={label}><summary className="cursor-pointer">{label} ({list.length})</summary>
              {list.map(t=><p key={t.key}>{t.discipline} · {t.subject} · peso {t.weight}</p>)}
            </details>)}
        </div>}
        <div className="max-h-96 divide-y overflow-y-auto">{current.items.map(t=>{
          const matches=lessons.filter(l=>normalize(l.disciplineName)===normalize(t.discipline)&&normalize(l.title).includes(normalize(t.subject)));
          const related=questions.filter(q=>normalize(q.discipline)===normalize(t.discipline)&&normalize(q.subject).includes(normalize(t.subject)));
          const evidence=topics.filter(topic=>normalize(topic.discipline)===normalize(t.discipline)&&normalize(topic.subject).includes(normalize(t.subject)));
          const due=pending(related);
          const lastReview=related.flatMap(item=>reviewByKey.get(questionKey(item.id))?.reviewedAt??[]).sort().at(-1);
          return <details key={t.key} className="py-3"><summary className="cursor-pointer break-words">{t.discipline} · {t.subject} · peso {t.weight} · {matches.length} aulas · {related.length} questões</summary>
            <p className="my-2 text-sm">{matches.filter(l=>l.progress?.status==="completed").length} aulas concluídas · {due} revisões pendentes{lastReview && " · Última revisão em "+new Date(lastReview).toLocaleDateString("pt-BR",{timeZone:"America/Sao_Paulo"})}</p>
            {evidence.map(topic=><p className="text-sm" key={topic.key}>{topic.subject} · {topic.level} · {topic.reason}</p>)}
            {due>0 && <button className="ghost-button" onClick={review}>Abrir revisões</button>}
            {!matches.length && <p>Sem aula correspondente pelo título.</p>}
            {matches.map(l=><button className="ghost-button" key={l.id} onClick={()=>open(l.id)}>{l.progress?.status==="completed" ? "✓ " : ""}{l.title}</button>)}
            {!!related.length && <button className="action-button" onClick={()=>practice(related.slice(0,10),false)}>Praticar assunto</button>}
          </details>;
        })}</div>
      </>}
    </section>
    <section className="shell-card space-y-4 p-5">
      <h2 className="font-display text-xl font-bold">Semana sugerida</h2>
      <p className="text-sm">O plano usa as aulas por concluir, os acertos, as revisões pendentes e a soma dos pesos informados por disciplina. A sugestão muda com seu progresso e preserva sua agenda manual.</p>
      <fieldset disabled={busy||!!fixed}>
        <legend className="mb-2 font-semibold">Dias disponíveis</legend>
        <div className="flex flex-wrap gap-2">{["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"].map((label,index)=>{
          const id=String(index),active=weekdays.includes(id);
          return <button key={label} type="button" aria-pressed={active} disabled={active&&weekdays.length===1}
            className={active?"action-button":"ghost-button"}
            onClick={()=>setWeekdays(active?weekdays.replace(id,""):weekdays+id)}>{label}</button>;
        })}</div>
      </fieldset>
      <label>Minutos por dia <select disabled={busy||!!fixed} className="min-h-11 rounded-lg border bg-card px-3" value={budget} onChange={e=>{
        setBudget(e.target.value);
      }}>{[15,30,45,60,90,120].map(n=><option key={n}>{n}</option>)}</select></label>
      <p className="text-sm">Fixe a semana para manter a ordem das disciplinas. Pendências passam para o próximo dia disponível, com um bloco por dia até a véspera da prova.</p>
      {weekSync.failed||daySync.failed?<p role="alert">Confira a conexão antes de mudar de dispositivo.</p>:null}
      {fixed?<button disabled={busy} className="ghost-button" onClick={()=>{
        if(window.confirm("Voltar às sugestões e descartar as marcações deste plano? As aulas e questões continuarão registradas."))setWeek("");
      }}>Voltar às sugestões</button>:!!schedule.length&&<button disabled={busy} className="action-button" onClick={pin}>Fixar semana</button>}
      {!schedule.length && <p>{days!==null && days<=0 ? "A data da prova já chegou. Atualize a data no painel." : groups.length ? "Nenhum dia disponível até a prova." : "Sem disciplinas com aulas publicadas."}</p>}
      {schedule.map((step,index)=>{
        const lesson=lessons.find(l=>l.disciplineName===step.name && l.progress?.status!=="completed");
        const items=questions.filter(q=>q.discipline===step.name);
        return <div key={index} className="flex flex-wrap items-center gap-3 border-t pt-3">
          <div className="min-w-0 flex-1 basis-60"><strong>{step.done?"Concluída":!step.date?"Sem dia disponível":new Date(step.date).toLocaleDateString("pt-BR",{timeZone:"UTC",weekday:"short",day:"numeric",month:"short"})} · {step.name}</strong>
          <p className="text-sm">Teoria {step.study} min · Revisão {step.review} min · Prática {step.practice} min</p></div>
          {fixed&&<label className="flex min-h-11 items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={step.done} disabled={busy} onChange={()=>{
            setWeek(JSON.stringify({...fixed,tasks:fixed.tasks.map((task,i)=>i===index?{...task,done:!task.done}:task)}));
          }}/>Bloco concluído<span className="sr-only"> {index+1} de {step.name}</span></label>}
          {step.date&&step.initial&&step.initial<step.date&&<span className="text-sm">Reagendado</span>}
          {pending(items)>0 && <button className="ghost-button" onClick={review}>Revisar agora</button>}
          {lesson && <button className="ghost-button" onClick={()=>open(lesson.id)}>Abrir aula</button>}
          {!!items.length && <button className="action-button" onClick={()=>practice(items.slice(0,10),index===schedule.length-1)}>{index===schedule.length-1 ? "Simulado" : "Praticar"}</button>}
        </div>;
      })}
    </section>
    <StudyEditalChecklist contents={lessons} onOpen={open}/>
  </div>;
}
