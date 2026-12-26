import {lessonLabel} from "@/lib/publishedStudyContents";
import {formatBrazilDate} from "@shared/brazilStudyDay";
import {trpc} from "@/lib/trpc";
import {readStudyWeek} from "@shared/studyWeek";
import {useStudyPreference} from "@/lib/useStudyPreference";
import { useMemo, useState } from "react";
import { brazilStudyDayKey } from "@shared/brazilStudyDay";
import { compareEditions, normalize, parseEdition, linkLessons, weeklyPlan, reschedule } from "@/lib/syllabus";
import { analyzeTopics, examDays, questionKey } from "@/lib/learning";
import type { SimulationQuestion } from "@/lib/attempt";
import type { StudyState } from "@/lib/studyEngine";
import type { EdictChecklistContent } from "@/lib/editalChecklist";
import { StudyEditalChecklist } from "./StudyEditalChecklist";

function quantity(n:number,singular:string,plural:string){
  return n+" "+(n===1?singular:plural);
}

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
  const [search,filter]=useState("");
  const [limit,showMore]=useState(20);
  const [rawLinks,saveLinks,linkSync]=useStudyPreference(key,courseId,"links","[]");
  const links=useMemo<Map<string,number>>(()=>{
    try{
      const values=JSON.parse(rawLinks);
      const result=new Map<string,number>();
      for(const [topic,id] of values)if(typeof topic==="string"&&Number.isSafeInteger(id)&&id>=0)result.set(topic,id);
      return result;
    }catch{return new Map();}
  },[rawLinks]);
  const [choosing,setChoosing]=useState("");
  function choose(topic:string,choice:string){
    const next=new Map(links);
    if(choice==="")next.delete(topic);
    else next.set(topic,Number(choice));
    saveLinks(JSON.stringify(Array.from(next)));
  }
  const [showArchive,show]=useState(false);
  const [pages,setPages]=useState<number[]>([]);
  const archive=trpc.study.editions.list.useQuery({courseId,before:pages.at(-1)},{enabled:showArchive,refetchOnWindowFocus:false});
  const send=trpc.study.editions.add.useMutation({onSuccess:async()=>{if(pages.length)setPages([]);else await archive.refetch();}});
  function restoreVersion(version:Version){
    const next=[{source:version.source,text:version.text},...versions.filter(v=>v.source!==version.source||v.text!==version.text)];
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
  const filtered=current?.items.filter(item=>item.key.replace("|"," ").includes(normalize(search)))??[];
  const changes=previous && compareEditions(previous,current);
  function save(){
    try {
      const edition=parseEdition(source.trim(),text.trim());
      const version={source:edition.source,text:text.trim()};
      const next=[version,...versions.filter(v=>v.source!==version.source||v.text!==version.text)];
      localStorage.setItem(key,JSON.stringify(next));
      send.mutate({courseId,...version});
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
      <p className="text-sm">Registre os tópicos com a fonte oficial. O vínculo com aulas é sugerido pelo nome da disciplina e pelo título. Confira a correspondência no edital. Ao salvar, a versão fica neste navegador e é enviada ao arquivo da conta. Use apenas endereços públicos, sem tokens ou dados pessoais.</p>
      <details className="rounded-xl border p-4">
        <summary className="cursor-pointer font-bold">Registrar versão do edital</summary>
        <label className="mt-4 block">Endereço público da fonte<input type="url" value={source} onChange={e=>setSource(e.target.value)} className="filter-control" placeholder="https://"/></label>
        <label className="mt-3 block">Uma linha por tópico, no formato disciplina | assunto | peso
          <textarea value={text} onChange={e=>setText(e.target.value)} maxLength={60000} className="mt-2 block min-h-32 w-full rounded-xl border bg-card p-3" placeholder="Língua Portuguesa | Concordância | 2"/>
        </label>
        <p className="my-3 text-sm">Use pesos maiores que zero e até 100. Sem peso informado, usamos 1.</p>

        {URL.canParse(source)&&<p className="my-3 break-all text-sm">Confirme se {new URL(source).hostname} pertence à banca ou ao órgão responsável e confira a data da retificação.</p>}
        <button className="action-button" disabled={send.isPending} onClick={save}>Salvar versão</button>
      </details>
      {!showArchive&&send.isError&&<p role="alert">Versão salva neste navegador. Tente enviar novamente pelo arquivo da conta.</p>}
      {!showArchive&&send.isSuccess&&<p role="status">Edital salvo na conta.</p>}
      {error&&<p role="alert">{error}</p>}
      <details className="rounded-xl border p-4" onToggle={e=>show(e.currentTarget.open)}>
        <summary className="cursor-pointer font-semibold">Arquivo de editais da conta</summary>
        <p className="my-3 text-sm">Dez versões por página, começando pelas mais recentes. Envie apenas endereços públicos, sem credenciais. Ao usar uma versão, o histórico deste navegador é mantido.</p>
        {versions.length>0&&<button className="action-button" disabled={send.isPending||archive.isLoading} onClick={()=>send.mutate({courseId,...versions[0]})}>
          {send.isPending?"Enviando…":"Enviar versão atual para a conta"}
        </button>}
        {send.isSuccess&&<p role="status">Versão disponível na conta.</p>}
        {send.isError&&<p role="alert">Não foi possível enviar. Confira a fonte e a conexão.</p>}
        {archive.isLoading&&<p role="status">Consultando arquivo…</p>}
        {archive.isError&&<button className="ghost-button" onClick={()=>void archive.refetch()}>Consultar novamente</button>}
        {archive.data?.length===0&&<p role="status">{pages.length?"Fim do arquivo.":"Nenhuma versão enviada neste curso."}</p>}
        {archive.data?.map(row=>{
          const active=row.source===versions[0]?.source&&row.text===versions[0]?.text;
          return <article key={row.id} className="mt-3 space-y-2 border-t pt-3">
            <a href={row.source} target="_blank" rel="noreferrer" className="break-all font-semibold underline">{row.source}</a>
            <p className="text-sm">{formatBrazilDate(row.createdAt)} · {quantity(row.text.split("\n").length,"tópico","tópicos")}</p>
            <details><summary>Ver tópicos</summary><p className="max-h-60 overflow-auto whitespace-pre-wrap">{row.text}</p></details>
            <button disabled={active} className="ghost-button" onClick={()=>restoreVersion(row)}>{active?"Versão em uso":"Usar esta versão"}</button>
          </article>;
        })}
        <nav className="mt-3 flex flex-wrap gap-2" aria-label="Histórico da conta">
          {pages.length>0&&<button className="ghost-button" onClick={()=>setPages(pages.slice(0,-1))}>Mais recentes</button>}
          {archive.data?.length===10&&<button className="ghost-button" onClick={()=>setPages([...pages,archive.data![9].cursor])}>Mais antigas</button>}
        </nav>
      </details>
      {editions.length>1&&<details className="rounded-xl border p-4">
        <summary className="cursor-pointer font-semibold">Histórico de versões ({editions.length})</summary>
        {editions.map((edition,i)=><details className="border-b py-3" key={i}>
          <summary>Versão {editions.length-i} · {quantity(edition.items.length,"tópico","tópicos")}</summary>
          <a href={edition.source} target="_blank" rel="noreferrer" className="underline">Abrir fonte</a>
          {i>0&&<button className="ghost-button" onClick={()=>restoreVersion(versions[i])}>Usar como atual</button>}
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
        <div className="flex flex-wrap items-center gap-3">
          <label className="min-w-0 flex-1 basis-60 text-sm font-semibold">Buscar no edital
            <input className="filter-control mt-1" value={search} onChange={e=>{filter(e.target.value);showMore(20);}} placeholder="Disciplina ou tópico"/>
          </label>
          <span className="text-sm" role="status">{quantity(filtered.length,"tópico","tópicos")}</span>
        </div>
        {!filtered.length&&<button className="ghost-button" onClick={()=>filter("")}>Mostrar todos os tópicos</button>}
        <div className="max-h-96 divide-y overflow-y-auto">{filtered.slice(0,limit).map(t=>{
          const correction=links.get(t.key);
          const available=correction===0||lessons.some(l=>l.id===correction);
          const matches=linkLessons(lessons,t,correction);
          const related=questions.filter(q=>normalize(q.discipline)===normalize(t.discipline)&&normalize(q.subject).includes(normalize(t.subject)));
          const evidence=topics.filter(topic=>normalize(topic.discipline)===normalize(t.discipline)&&normalize(topic.subject).includes(normalize(t.subject)));
          const due=pending(related);
          const lastReview=related.flatMap(item=>reviewByKey.get(questionKey(item.id))?.reviewedAt??[]).sort().at(-1);
          return <details key={t.key} className="py-3"><summary className="cursor-pointer break-words">{t.discipline} · {t.subject} · peso {t.weight} · {quantity(matches.length,"aula","aulas")} · {quantity(related.length,"questão","questões")}{available&&" · Vínculo revisado"}</summary>
            <p className="my-2 text-sm">{quantity(matches.filter(l=>l.progress?.status==="completed").length,"aula concluída","aulas concluídas")} · {quantity(due,"revisão pendente","revisões pendentes")}{lastReview && " · Última revisão em "+new Date(lastReview).toLocaleDateString("pt-BR",{timeZone:"America/Sao_Paulo"})}</p>
            {evidence.map(topic=><p className="text-sm" key={topic.key}>{topic.subject} · {topic.level} · {topic.reason}</p>)}
            {due>0 && <button className="ghost-button" onClick={review}>Abrir revisões</button>}
            {!matches.length&&<p>{correction===0?"Sem vínculo por sua escolha.":"Sem aula correspondente pelo título."}</p>}
            {correction!==undefined&&!available&&<p>A aula escolhida deixou de estar disponível. Voltamos à sugestão automática.</p>}
            <button type="button" className="ghost-button" disabled={linkSync.loading||linkSync.saving} aria-expanded={choosing===t.key}
              onClick={()=>setChoosing(choosing===t.key?"":t.key)}>Revisar vínculo</button>
            {choosing===t.key&&<label className="my-3 block text-sm">Aula deste tópico
              <select className="filter-control" value={available?correction:""} onChange={e=>choose(t.key,e.target.value)}>
                <option value="">Usar sugestão pelo título</option>
                <option value="0">Nenhuma aula corresponde</option>
                {lessons.map(lesson=><option key={lesson.id} value={lesson.id}>{lesson.disciplineName} · {lessonLabel(lesson.title)}</option>)}
              </select>
              {linkSync.failed?"Sincronização pendente.":"O ajuste é compartilhado entre as versões deste curso na sua conta."}
            </label>}
            {matches.map(l=><button className="ghost-button" key={l.id} onClick={()=>open(l.id)}>{l.progress?.status==="completed" ? "✓ " : ""}{lessonLabel(l.title)}</button>)}
            {!!related.length && <button className="action-button" onClick={()=>practice(related.slice(0,10),false)}>Praticar assunto</button>}
          </details>;
        })}</div>
        {limit<filtered.length&&<button className="ghost-button" onClick={()=>showMore(limit+20)}>Exibir mais tópicos</button>}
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
