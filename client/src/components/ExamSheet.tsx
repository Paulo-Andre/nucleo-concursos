import { ScoreCalculator } from "./ScoreCalculator";
import { useEffect, useState, useRef } from "react";
import { QuestionStatement } from "./QuestionStatement";
import type { SimulationQuestion, Attempt } from "@/lib/attempt";

export function ExamSheet({ attempt, change:commit, finish, cancel, saving }: {
  attempt: Attempt; change: (next: Attempt) => void; finish: (activeMs:number[]) => void;
  cancel: () => void; saving: boolean;
}) {
  const [time, setTime] = useState(Date.now);
  const crossed=attempt.crossed??[];
  useEffect(() => {
    const timer = setInterval(() => setTime(Date.now()),1000);
    return () => clearInterval(timer);
  }, []);
  const elapsed = Math.max(0, Math.floor((time - attempt.startedAt) / 1000));
  const { questions, index, answers, marks = [] } = attempt;
  const times=useRef(attempt.activeMs??questions.map(()=>0));
  const since=useRef<number|null>(null);
  function snapshot(){
    const now=performance.now();
    const next=[...times.current];
    if(!saving&&since.current!==null){
      next[index]=Math.min(604800000,next[index]+Math.max(0,Math.round(now-since.current)));
    }
    since.current=document.hidden?null:now;
    times.current=next;
    return next;
  }
  function change(next:Attempt){commit({...next,activeMs:snapshot()});}
  useEffect(()=>{
    const onVisibility=()=>{
      if(document.hidden&&!saving)change(attempt);
      else since.current=document.hidden?null:performance.now();
    };
    document.addEventListener("visibilitychange",onVisibility);
    return ()=>document.removeEventListener("visibilitychange",onVisibility);
  },[attempt,commit,saving]);
  useEffect(()=>{since.current=saving||document.hidden?null:performance.now();},[saving]);
  const current = questions[index];
  const marked = marks.includes(current.id);
  const answered = Object.keys(answers).length;
  const options = current.questionType === "multipla_escolha" ? current.options : [true,false];
  return <section className="shell-card space-y-6 p-5 sm:p-8">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="font-display text-xl font-bold">{attempt.mastery?"Prova de domínio":"Modo prova"}</h2>
      <span role="timer" className="font-mono">{String(Math.floor(elapsed/3600)).padStart(2,"0")}:{String(Math.floor(elapsed/60)%60).padStart(2,"0")}:{String(elapsed%60).padStart(2,"0")}</span>
      <button type="button" disabled={saving} className="ghost-button" onClick={cancel}>Abandonar</button>
    </div>
    <p role="status" className="text-sm">Questão {index+1} de {questions.length} · {answered} respondidas · {marks.length} marcadas</p>
    <progress className="w-full accent-primary" aria-label="Questões respondidas" max={questions.length} value={answered}/>
    <fieldset disabled={saving} className="min-w-0 space-y-4">
      <legend className="mb-2 text-sm font-semibold">{current.discipline} · {attempt.mastery?current.subject+" · ":""}{current.source}</legend>
      <QuestionStatement statement={current.statement} passage={current.passage} questionType={current.questionType}/>
      {options.map((option,i)=>{
        const key = current.id + ":" + i;
        const disabled = crossed.includes(key);
        const selected = answers[current.id] === option;
        return <div className="flex flex-wrap items-center gap-2" key={key}>
          <button type="button" aria-pressed={selected} disabled={disabled}
            className={"min-h-12 flex-1 basis-48 rounded-xl border p-3 text-left disabled:line-through disabled:opacity-60 " + (selected ? "border-primary bg-secondary font-bold" : "")}
            onClick={()=>change({...attempt,answers:{...answers,[current.id]:option}})}>
            {typeof option === "string" ? String.fromCharCode(i+65) + ". " + option : option ? "Certo" : "Errado"}
          </button>
          <button type="button" disabled={selected} aria-pressed={disabled} className="ghost-button disabled:opacity-50"
            aria-label={(disabled?"Restaurar":"Riscar")+" alternativa "+(typeof option==="string"?String.fromCharCode(65+i):option?"Certo":"Errado")}
            onClick={()=>change({...attempt,crossed:disabled ? crossed.filter(x=>x!==key) : [...crossed,key]})}>{disabled ? "Restaurar" : "Riscar"}</button>
        </div>;
      })}
      <button type="button" aria-pressed={marked} className="ghost-button" onClick={()=>change({...attempt,marks:marked ? marks.filter(id=>id!==current.id) : [...marks,current.id]})}>
        {marked ? "Desmarcar revisão" : "Marcar para revisão"}
      </button>
      <div className="flex flex-wrap gap-2">
        {["Próxima sem resposta","Próxima marcada"].map((label,mode)=>{
          const next=questions.map((_,i)=>(index+i+1)%questions.length).find(i=>i!==index&&
            (mode?marks.includes(questions[i].id):!Object.hasOwn(answers,questions[i].id)));
          return next===undefined?null:<button type="button" key={label} className="ghost-button"
            onClick={()=>change({...attempt,index:next})}>{label}</button>;
        })}
      </div>
      <nav aria-label="Folha de respostas" className="flex flex-wrap gap-2">
        {questions.map((q,i)=><button type="button" key={q.id} aria-current={i===index ? "step" : undefined}
          aria-label={`Questão ${i+1}, ${Object.hasOwn(answers,q.id)?"respondida":"sem resposta"}${marks.includes(q.id)?", marcada para revisão":""}`}
          className={"min-h-11 min-w-11 rounded-lg border p-2 " + (index===i ? "border-primary font-bold" : "")}
          onClick={()=>change({...attempt,index:i})}>{i+1}{Object.hasOwn(answers,q.id) ? " ✓" : ""}{marks.includes(q.id) && " ★"}</button>)}
      </nav>
      <div className="flex flex-wrap gap-3">
        {index>0 && <button type="button" className="ghost-button" onClick={()=>change({...attempt,index:index-1})}>Anterior</button>}
        {index+1<questions.length && <button type="button" className="action-button" onClick={()=>change({...attempt,index:index+1})}>Próxima</button>}
        <button type="button" disabled={answered!==questions.length} className="action-button disabled:opacity-50" onClick={()=>finish(snapshot())}>{saving ? "Salvando…" : "Finalizar prova"}</button>
      </div>
    </fieldset>
  </section>;
}

const display = (answer: SimulationQuestion["answer"]) => typeof answer === "string" ? answer : answer ? "Certo" : "Errado";
export function AnswerKey({attempt,scope,courseId}: {attempt: Attempt;scope:string;courseId:string}) {
  return <section className="shell-card mx-auto mt-5 max-w-5xl p-5">
    <h2 className="font-display text-xl font-bold">Gabarito comentado</h2>
    {attempt.mastery && <section aria-label="Recomendação após a prova" className="rounded-xl bg-secondary p-4 text-secondary-foreground">
      <h3 className="font-semibold">Prova de domínio · {attempt.questions[0].subject}</h3>
      <p className="mt-1 text-sm">{attempt.questions.every(q=>attempt.answers[q.id]===q.answer)
        ? "Você acertou a rodada inteira. Faça uma nova rodada em outro dia para verificar a retenção."
        : "Abra os erros abaixo, explique cada correção com suas palavras e refaça o assunto em outro dia."}</p>
      <p className="mt-2 text-sm">Confira no mapa a evolução das questões distintas e dos dias de prática.</p>
    </section>}
    <ScoreCalculator courseId={courseId} attempt={attempt} scope={scope}/>
    {attempt.questions.map((q,i)=><details key={q.id} className="border-b py-3">
      <summary className="cursor-pointer font-semibold">Questão {i+1} · {attempt.answers[q.id]===q.answer ? "Acerto" : "Erro"} · {q.discipline}{attempt.activeMs&&" · Tempo ativo "+(attempt.activeMs[i]/1000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" s"}</summary>
      <QuestionStatement statement={q.statement} passage={q.passage} questionType={q.questionType}/>
      <p>Sua resposta — {display(attempt.answers[q.id])}</p>
      <p className="font-bold">Gabarito — {display(q.answer)}</p>
      <p className="whitespace-pre-line">{q.explanation}</p>
    </details>)}
  </section>;
}
