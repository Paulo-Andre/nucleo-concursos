import {normalizeStudySearch} from "@/lib/studyLibraryFilters";
import {useFocusHistory} from "@/lib/useFocusHistory";
import {loadFocus} from "@/lib/focusTimer";
import {useStudyPreference} from "@/lib/useStudyPreference";
import {StudyToday,type TodayProps} from "./StudyToday";
import { useMemo, useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Award, Search, SlidersHorizontal, ChevronRight, Target, Timer, Star } from "lucide-react";
import { brazilStudyDayKey } from "@shared/brazilStudyDay";
import { masterySession, adaptiveSession, missionProgress, analyzeTopics, examDays, matchQuestions, planSession, questionKey, type Filters, type StudyItem } from "@/lib/learning";
import type { StudyState } from "@/lib/studyEngine";

type Context<T extends StudyItem> = {
  questions: T[];
  state: StudyState;
  scope: string;
  start: (questions: T[], exam: boolean, mastery?: boolean) => void;
};

export function LearningGuide<T extends StudyItem>({ state, questions, scope, courseId, start, due, review, expanded, ranking, daily }: Context<T> & {
  courseId:string; daily: TodayProps; due: number; review: () => void; expanded?: boolean; ranking?: number | null;
}) {
  const focus=useFocusHistory(courseId,loadFocus(scope));
  const [exam, setExam, examSync] = useStudyPreference(scope,courseId,"exam");
  const [goal, setGoal, goalSync] = useStudyPreference(scope,courseId,"goal", "10");
  const [minutes, setMinutes, timeSync] = useStudyPreference(scope,courseId,"minutes", "30");
  const [filter, setFilter] = useState("");
  const today = brazilStudyDayKey();
  const remaining = examDays(exam, today);
  const topics = useMemo(() => analyzeTopics(questions, state.answers), [questions, state.answers, today]);
  const stats = useMemo(() => {
    const ids = new Set(questions.map(item => item.id));
    const answers = state.answers.filter(item => ids.has(questionKey(item.questionId)));
    const recent = (days: number) => {
      const date = new Date(Date.parse(today) - (days - 1) * 86400000).toISOString().slice(0,10);
      const records = answers.filter(item => brazilStudyDayKey(new Date(item.answeredAt)) >= date);
      return records.length ? Math.round(100 * records.filter(item => item.correct).length / records.length) + "%" : "Sem dados";
    };
    const errors = new Set<string>();
    for (const item of answers) {
      const key = questionKey(item.questionId);
      if (item.correct) errors.delete(key);
      else errors.add(key);
    }
    return {
      errors, week: recent(7), month: recent(30),
      ...missionProgress(answers,today),
    };
  }, [questions, state.answers, today]);
  const session = planSession(topics, Number(minutes));
  const elapsed = state.simulationSeconds??state.simulations.reduce((sum, sim) => sum + sim.elapsedSeconds, 0);
  const filtered = topics.filter(t => normalizeStudySearch(t.discipline+" "+t.subject).includes(normalizeStudySearch(filter)));
  const [assessmentKey,setAssessmentKey]=useState("");
  const assessment=expanded ? filtered.find(topic=>topic.key===assessmentKey) ?? filtered[0] : undefined;
  const round=useMemo(()=>assessment ? masterySession(questions,assessment,state.answers) : [],
    [assessment,questions,state.answers]);
  const practice = (key: string) => {
    const ids = new Set(topics.find(t => t.key === key)?.items.map(q => q.id));
    const items = questions.filter(item => ids.has(item.id));
    items.sort((a,b) => Number(stats.errors.has(b.id)) - Number(stats.errors.has(a.id)));
    if (items.length) start(items.slice(0,10), false);
  };
  const next=session[0]?.topic;
  return <>
    {!expanded && <StudyToday {...daily} state={state} count={stats.count} goal={Number(goal)||10} due={due} review={review}
      topic={next?{title:next.subject,reason:next.discipline+" · "+next.reason,run:()=>practice(next.key)}:undefined}/>}
    <section className="shell-card nc-insights mb-6 space-y-5 p-5 sm:p-7" aria-label="Orientação de estudo">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="eyebrow">Desempenho no curso</p>
        <h2 className="font-display mt-1 text-xl font-bold">{expanded ? "Mapa de domínio" : "Ritmo e metas"}</h2>
      </div>
      <label className="text-sm font-medium">{remaining === null ? "Data da prova" : remaining < 0 ? "Prova encerrada" : !remaining ? "Prova hoje" : remaining + " dias até a prova"}
        <input className="ml-2 min-h-11 rounded-lg border bg-card px-2" aria-label="Data da prova" type="date" value={exam} onChange={e=>setExam(e.target.value)} />
      </label>
    </div>
    <div className="grid gap-5 text-sm sm:grid-cols-2 xl:grid-cols-4">
      <div><label>Meta diária <select className="ml-2 rounded-lg border bg-card p-1" value={goal} onChange={e=>setGoal(e.target.value)}>{[5,10,20,30,50].map(n=><option key={n}>{n}</option>)}</select></label>
        {expanded&&<progress className="mt-2 block h-2 w-full accent-emerald-600" aria-label="Questões de hoje" value={Math.min(stats.count, Number(goal))} max={goal}/>}
        {expanded&&<p className="mt-1">{stats.count} {stats.count === 1 ? "questão" : "questões distintas"} {stats.count >= Number(goal) ? "· Meta alcançada" : ""}</p>}
      </div>
      <div><p>Acertos em 7 e 30 dias</p><strong className="mt-2 block">{stats.week} / {stats.month}</strong></div>
      <div><p>Tempo em simulados da conta</p><strong className="mt-2 block">{elapsed < 60 ? elapsed + "s" : Math.floor(elapsed / 3600) + "h " + Math.floor(elapsed / 60) % 60 + "min"}</strong><p>Foco concluído hoje · {focus.minutes} min{focus.failed?" · sincronização pendente":""}</p></div>
      <div><p>Posição geral</p><strong>{ranking ? ranking + "º" : "Sem classificação"}</strong>
        {expanded&&<button type="button" className="ml-2 min-h-11 text-primary underline" onClick={review}>{due} {due===1 ? "revisão" : "revisões"} para hoje</button>}
      </div>
    </div>
    <details className="rounded-xl border p-3 text-sm">
      <summary className="cursor-pointer font-semibold"><Award className="mr-2 inline text-amber-600" size={18}/>Missões e conquistas · {stats.activeDays} de 7 dias com prática</summary>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          {name:"Meta de hoje", total:Number(goal), count:stats.count, unit:"questões distintas"},
          {name:"Semana consistente", total:5, count:stats.activeDays, unit:"dias com respostas nos últimos 7 dias"},
          {name:"Primeiro domínio", total:1, count:topics.filter(t=>t.level==="Domínio consolidado").length, unit:"assuntos consolidados"},
        ].map(item=><div key={item.name} className="rounded-xl bg-secondary p-4 text-secondary-foreground">
          <strong>{item.name}</strong>
          <progress className="my-2 block h-2 w-full accent-emerald-600" aria-label={item.name} max={item.total} value={Math.min(item.total,item.count)}/>
          <p>{item.count}/{item.total} {item.unit}</p>
          {item.count>=item.total && <p className="mt-1 font-bold"><Award size={16} className="mr-1 inline text-amber-600"/>Conquista alcançada</p>}
        </div>)}
      </div>
    </details>
    {expanded && <label className="block text-sm font-bold"><Timer className="mr-2 inline h-4 w-4"/>Tempo disponível
      <select className="ml-2 min-h-11 rounded-lg border bg-card px-3" value={minutes} onChange={e=>setMinutes(e.target.value)}>
        {[15,30,45,60,90].map(n=><option key={n} value={n}>{n} min</option>)}
      </select></label>}
    {expanded && (session.length ? session.slice(0,4).map(({topic, minutes, activity}) =>
      <div key={topic.key} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-secondary p-4 text-secondary-foreground">
        <div className="min-w-0 flex-1 basis-56"><strong className="block text-sm">{topic.discipline} · {activity}{expanded && " · " + minutes + " min"}</strong>
          <p className="my-2 line-clamp-2 break-words">{topic.subject}</p><p className="text-sm">{topic.reason}</p></div>
        <button type="button" className="action-button" onClick={()=>practice(topic.key)}>Praticar <ChevronRight size={16}/></button>
      </div>) : <p>Quando houver questões vinculadas ao curso, você poderá iniciar um diagnóstico.</p>)}
    {expanded && <>
      <p className="text-sm">A prioridade considera erros e tempo desde a última prática. Para consolidar um assunto, alcance 90% em pelo menos dez questões distintas, distribuídas por três dias. Consideramos a resposta mais recente de cada questão.</p>
      <input className="filter-control" value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Filtrar disciplinas e assuntos" aria-label="Filtrar disciplinas e assuntos"/>
      {assessment && <section className="nc-assessment rounded-2xl border bg-secondary p-4 text-secondary-foreground sm:p-5" aria-labelledby="assessment-title">
        <h3 id="assessment-title" className="font-display text-lg font-bold">Prova de domínio</h3>
        <p className="mt-1 text-sm">Responda sem consultar o material. Confira o gabarito no final e volte em outro dia para testar a retenção.</p>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <label className="min-w-0 flex-1 basis-64 text-sm font-semibold">Assunto da prova
            <select className="mt-1 block w-full rounded-lg border bg-card px-3 text-foreground"
              value={assessment.key} onChange={event=>setAssessmentKey(event.target.value)}>
              {filtered.map(topic=><option key={topic.key} value={topic.key}>{topic.discipline} · {topic.subject}</option>)}
            </select>
          </label>
          <button type="button" className="action-button" onClick={()=>start(round,true,true)}>
            <Target size={17}/>Iniciar prova · {round.length} {round.length===1?"questão":"questões"}
          </button>
        </div>
        <div className="mt-3 text-sm" role="status">
          <strong className="block">{assessment.subject}</strong>
          {assessment.total
            ? <p>{assessment.level} · {assessment.correct} de {assessment.total} acertos · {assessment.days} {assessment.days===1?"dia registrado":"dias registrados"}</p>
            : <p>Faça a primeira rodada para iniciar o diagnóstico.</p>}
        </div>
        {assessment.items.length<10 && <p className="mt-1 text-sm">Este assunto ainda tem menos de dez questões disponíveis. A prova serve para diagnóstico parcial.</p>}
      </section>}
      <div className="nc-map max-h-[65vh] divide-y overflow-y-auto">
        {filtered.map(topic=><button type="button" key={topic.key} data-level={topic.level} className="grid w-full items-center gap-2 rounded-lg p-3 text-left hover:bg-secondary md:grid-cols-[1fr_12rem]" onClick={()=>practice(topic.key)}>
          <span className="min-w-0"><strong className="text-sm">{topic.discipline}</strong><span className="block break-words">{topic.subject}</span><small>{topic.reason}</small></span>
          <span className="font-semibold text-primary">{topic.level}<progress className="mt-1 block h-2 w-full accent-emerald-600" aria-label="Acertos" value={topic.correct} max={topic.total || 1}/></span>
        </button>)}
        {!filtered.length && <p>Nenhum assunto encontrado.</p>}
      </div>
    </>}
    <small className="block text-muted-foreground">{[examSync,goalSync,timeSync].some(s=>s.failed)?"Falha ao sincronizar as preferências.":[examSync,goalSync,timeSync].some(s=>s.saving)?"Salvando na conta…":"Novos ajustes de metas, tempo e data são salvos na sua conta."} O diagnóstico considera as questões disponíveis no curso atual.</small>
  </section></>;
}

const fieldLabels = { discipline: "Disciplina", difficulty: "Dificuldade", questionType: "Tipo", banca: "Banca", year: "Ano" };
export function PracticeBank<T extends StudyItem>({ questions, scope, state, start, courseId }: Context<T> & {courseId:string}) {
  const [filters, set] = useState<Filters>({});
  const [onlySaved, toggle] = useState(false);
  const [onlyErrors, setErrors] = useState(false);
  const [saved, save, favoritesSync] = useStudyPreference(scope,courseId,"favorites");
  const [count, setCount] = useState(10);
  const [title,setTitle]=useState("");
  const [book,setBook]=useState("");
  const books=trpc.study.notebooks.list.useQuery({courseId},{refetchOnWindowFocus:false});
  const notebooks=books.data??[];
  const selectedBook=new Set(notebooks.find(n=>n.name===book)?.questionIds.map(id=>"central-"+id));
  const create=trpc.study.notebooks.create.useMutation({
    onSuccess:async ({name})=>{
      await books.refetch();
      setBook(name); setTitle(""); set({}); toggle(false); setErrors(false); setLimit(25);
      toast.success("Caderno salvo na sua conta.");
    },
    onError:()=>toast.error("Não foi possível salvar o caderno. Atualize a seleção e tente novamente."),
  });
  const favorites = new Set(saved.split(",").filter(Boolean));
  const last = new Map(state.answers.map(a=>[questionKey(a.questionId),a.correct]));
  const [subjects,choose]=useState<string[]>([]);
  const [query,search]=useState("");
  const [shown,show]=useState(12);
  const options=useMemo(()=>Array.from(new Set(questions
    .filter(q=>!filters.discipline||q.discipline===filters.discipline)
    .map(q=>q.subject).filter(Boolean))).sort((a,b)=>a.localeCompare(b,"pt-BR")),[questions,filters.discipline]);
  const terms=normalizeStudySearch(query).split(/\s+/);
  const suggestions=options.filter(s=>subjects.includes(s)||terms.every(t=>normalizeStudySearch(s).includes(t)))
    .sort((a,b)=>Number(subjects.includes(b))-Number(subjects.includes(a)));
  const visible = matchQuestions(questions, filters).filter(q=>(!subjects.length||subjects.includes(q.subject)) && (!book || selectedBook.has(q.id)) && (!onlySaved || favorites.has(q.id)) && (!onlyErrors || last.get(q.id) === false));
  const [limit, setLimit] = useState(25);
  const input = (key: keyof Filters, value: string) => { if(key==="discipline"){choose([]);search("");show(12);} set(old=>({...old,[key]:value})); setLimit(25); };
  const applied=subjects.length+Object.values(filters).filter(Boolean).length+Number(onlySaved)+Number(onlyErrors)+Number(!!book);
  function reset(){
    choose([]);search("");show(12);set({});setBook("");toggle(false);setErrors(false);setLimit(25);
  }
  const [expanded,expand]=useState(false);
  return <section className="nc-bank space-y-4">
    <header className="flex flex-wrap items-end justify-between gap-2">
      <div><p className="eyebrow">Prática dirigida</p><h2 className="font-display text-3xl font-bold">Banco de questões</h2></div>
    <p className="text-sm text-muted-foreground" role="status">{favoritesSync.failed?"Falha na sincronização de favoritas. Confira a conexão.":favoritesSync.saving?"Salvando favoritas…":favoritesSync.loading?"Carregando favoritas…":favorites.size+(favorites.size===1?" favorita":" favoritas")+" neste curso"}</p>
    </header>
    <div className="shell-card space-y-4 p-4 sm:p-5">
    <div className="flex flex-wrap items-center gap-3">
    <div className="relative min-w-0 flex-1 basis-52">
    <Search className="absolute top-3 left-3 text-muted-foreground" aria-hidden="true" size={19}/>
    <input type="search" placeholder="Pesquisar enunciado ou texto-base" aria-label="Pesquisar questões" className="filter-control" value={filters.text ?? ""} onChange={e=>input("text",e.target.value)} />
    </div>
    <button className="ghost-button" type="button" aria-controls="bank-filters" aria-expanded={expanded}
      onClick={()=>expand(!expanded)}><SlidersHorizontal size={17}/>Filtros {applied>0&&"("+applied+")"}</button>
    {applied>0&&<button className="min-h-11 text-sm font-semibold underline" onClick={reset}>Limpar filtros</button>}
    </div>
    <div id="bank-filters" hidden={!expanded}>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <details className="min-w-0 rounded-xl border p-3 sm:col-span-2 lg:col-span-3">
        <summary className="cursor-pointer font-semibold">Assuntos · {subjects.length} selecionados</summary>
        <input type="search" aria-label="Buscar assuntos" className="filter-control my-2" placeholder="Pesquisar na disciplina" value={query} onChange={e=>{search(e.target.value);show(12);}}/>
        <div className="grid gap-x-4 md:grid-cols-2">
          {suggestions.slice(0,Math.max(shown,subjects.length)).map(s=><label key={s} className="flex min-h-11 items-center gap-2 break-words">
            <input type="checkbox" checked={subjects.includes(s)} onChange={e=>{
              choose(e.target.checked?[...subjects,s]:subjects.filter(x=>x!==s));setLimit(25);
            }}/><span className="min-w-0">{s}</span></label>)}
        </div>
        {!suggestions.length&&<p role="status">Nenhum assunto encontrado.</p>}
        {suggestions.length>Math.max(shown,subjects.length)&&<button type="button" className="ghost-button" onClick={()=>show(Math.max(shown,subjects.length)+12)}>Mais assuntos</button>}
      </details>
      {(Object.keys(fieldLabels) as Array<keyof typeof fieldLabels>).map(key=>
        <label key={key} className="min-w-0 text-sm">{fieldLabels[key]}
          <select className="filter-control" value={filters[key] ?? ""} onChange={e=>input(key,e.target.value)}>
            <option value="">Todos</option>
            {Array.from(new Set(questions.map(q=>String(q[key] ?? "")).filter(Boolean))).sort().map(value=>
              <option key={value} value={value}>{value === "certo_errado" ? "Certo ou errado" : value === "multipla_escolha" ? "Múltipla escolha" : value}</option>)}
          </select>
        </label>)}
    </div>
    </div>
    <div className="nc-quick">
      <label><input type="checkbox" checked={onlySaved} onChange={e=>toggle(e.target.checked)}/> Somente favoritas</label>
      <label><input type="checkbox" checked={onlyErrors} onChange={e=>setErrors(e.target.checked)}/> Última resposta incorreta</label>
    </div>
    <div className="nc-session">
      <label>Quantidade <select className="min-h-11 rounded-lg border bg-card px-3" value={count} onChange={e=>setCount(Number(e.target.value))}>{[1,5,10,20,30,60,120].map(n=><option key={n}>{n}</option>)}</select></label>
      <button disabled={!visible.length} className="action-button disabled:opacity-50" onClick={()=>start(visible.slice(0,count),true)}><Target size={17}/>Modo prova · {Math.min(count,visible.length)} {Math.min(count,visible.length)===1?"item":"itens"}</button>
      <button disabled={!visible.length} className="ghost-button disabled:opacity-50" onClick={()=>start(adaptiveSession(visible,state.answers,count),true)}>Simulado adaptativo</button>
      <p className="text-sm text-muted-foreground">O adaptativo intercala assuntos e prioriza erros e revisões da seleção.</p>
    </div>
    <details className="border-t pt-3">
      <summary className="cursor-pointer font-semibold">Meus cadernos ({notebooks.length})</summary>
      <p className="mt-2 text-sm">Salve a seleção de até 2.500 questões na sua conta. Só aparecem itens disponíveis no curso.</p>
      {books.isError && <p role="alert">Não foi possível consultar os cadernos. <button onClick={()=>void books.refetch()}>Tentar novamente</button></p>}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="min-w-0 flex-1 basis-48">Caderno
          <select aria-label="Caderno" className="filter-control" value={book} onChange={e=>{setBook(e.target.value); set({}); toggle(false); setErrors(false); setLimit(25);}}>
            <option value="">Todos os itens do curso</option>
            {notebooks.map(row=><option key={row.id} value={row.name}>{row.name}</option>)}
          </select>
        </label>
        <label className="min-w-0 flex-1 basis-48">Novo caderno
          <input className="filter-control" maxLength={60} placeholder="Nome do caderno" value={title} onChange={e=>setTitle(e.target.value)}/>
        </label>
        <button className="ghost-button disabled:opacity-50" disabled={!title.trim()||!visible.length||visible.length>2500||create.isPending||!books.isSuccess||notebooks.some(n=>n.name===title.trim())} onClick={()=>{
          create.mutate({courseId,name:title.trim(),questionIds:visible.map(q=>Number(q.id.replace(/^central-/,"")))});
        }}>{create.isPending?"Salvando…":"Salvar seleção"}</button>
      </div>
    </details>
    </div>
    <p role="status" className="font-semibold">{visible.length} {visible.length===1?"questão encontrada":"questões encontradas"} {book && "· "+book}</p>
    {!visible.length&&<div className="shell-card p-6">
      <h3 className="text-lg font-bold">{questions.length?"Nenhuma questão nesta combinação":"Sem questões publicadas"}</h3>
      <p className="mt-2">{questions.length?"Limpe os filtros ou escolha outro caderno.":"Consulte a biblioteca e os materiais disponíveis para este curso."}</p>
    </div>}
    <div className="space-y-3">{visible.slice(0,limit).map(q=><article key={q.id} className="shell-card nc-item">
      <button type="button" className="ghost-button" aria-pressed={favorites.has(q.id)} disabled={favoritesSync.loading||favoritesSync.saving} aria-label="Favoritar questão" onClick={()=>{
        if(favorites.has(q.id)) favorites.delete(q.id); else favorites.add(q.id);
        save([...favorites].join(","));
      }}><Star size={18} fill={favorites.has(q.id) ? "#e9ad38" : "none"}/></button>
      <div className="min-w-0 flex-1 basis-52"><div className="flex flex-wrap items-center gap-2 text-sm"><strong>{q.discipline}</strong>
        <span>{q.difficulty}</span><span className="nc-state">{!last.has(q.id)?"Inédita":last.get(q.id)?"Acertou":"Revisar"}</span></div>
        <p className="my-2 line-clamp-2 break-words">{q.statement}</p><small className="text-muted-foreground">{q.source}</small></div>
      <button className="ghost-button" onClick={()=>start([q],false)}>Resolver</button>
    </article>)}</div>
    {visible.length > limit && <button className="ghost-button" onClick={()=>setLimit(n=>n+25)}>Ver mais questões</button>}
  </section>;
}
