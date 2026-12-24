import {lessonHeading,lessonStage,lessonSummary,stageLabels} from "@/lib/publishedStudyContents";
type Lesson={id:number;title:string;disciplineName:string;progress?:{status:string;lastOpenedAt:string}|null;readingPeak?:number};

export function LessonTitle({title}:{title:string}){
  const {context,subject}=lessonHeading(title);
  return <span className="nc-lesson-title" title={title}>{context&&<small>{context}</small>}{subject}</span>;
}

export function LessonSummary({lessons,open,library,loading,error}:{lessons:Lesson[];open:(id:number)=>void;library:()=>void;loading:boolean;error:boolean}){
  const counts=lessonSummary(lessons);
  const next=lessons.filter(l=>l.progress?.status!=="completed").sort((a,b)=>
    (Date.parse(b.progress?.lastOpenedAt??"")||0)-(Date.parse(a.progress?.lastOpenedAt??"")||0)).slice(0,3);
  return <section className="shell-card p-5 sm:p-6" aria-labelledby="review-reading">
    <h3 id="review-reading" className="font-display text-xl font-bold">Progresso de leitura</h3>
    {error?<p role="alert">Não foi possível consultar o progresso das aulas.</p>:loading?<p role="status">Consultando aulas…</p>:!counts.total?<p>Nenhuma aula publicada neste curso.</p>:<>
      <p className="my-3">{counts.completed} de {counts.total} aulas concluídas</p>
      <dl className="nc-stages">{(["untouched","opened","started","studied","completed"] as const).map(key=>
        <div key={key}><dt>{stageLabels[key]}s</dt><dd>{counts[key]}</dd></div>)}</dl>
      <p className="mt-3 text-sm text-muted-foreground">Cada aula aparece em uma etapa. Abrir registra o acesso. A primeira rolagem inicia a leitura. Chegar a 80% do texto indica estudo estimado. Só o botão de conclusão confirma a aula.</p>
      {counts.allDone?<p className="mt-4 font-semibold">Todas as aulas foram concluídas.</p>:<div className="mt-4 grid gap-3 md:grid-cols-3">{next.map(l=>
        <button key={l.id} onClick={()=>open(l.id)} className="rounded-xl border p-4 text-left hover:bg-secondary">
          <small>{l.disciplineName} · {stageLabels[lessonStage(l)]}</small><strong className="mt-1 block"><LessonTitle title={l.title}/></strong>
        </button>)}</div>}
      <button className="ghost-button mt-4" onClick={library}>Consultar biblioteca</button>
    </>}
  </section>;
}
