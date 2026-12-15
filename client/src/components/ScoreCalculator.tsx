import { useState } from "react";
import type { Attempt } from "@/lib/attempt";
import { boardName, examScore, ruleFor, type Rules } from "@/lib/examScore";

export function ScoreCalculator({attempt,scope}:{attempt:Attempt;scope:string}) {
  const key=scope+":scoreRules";
  const [rules,setRules]=useState<Rules>(()=>{
    try {
      const raw = JSON.parse(localStorage.getItem(key)??"{}");
      return raw && typeof raw==="object" && !Array.isArray(raw) ? raw : {};
    } catch {return {};}
  });
  const [message,setMessage]=useState("");
  const items=attempt.questions.map(q=>({banca:q.banca,correct:attempt.answers[q.id]===q.answer}));
  const boards=Array.from(new Set(items.map(q=>boardName(q.banca))));
  return <details className="my-4 rounded-xl border p-4">
    <summary className="cursor-pointer font-bold">Calcular nota por banca</summary>
    <p className="my-3 text-sm">Informe os pesos do edital. Esta simulação não muda os acertos, a experiência nem a classificação.</p>
    <form className="space-y-3" onSubmit={event=>{
      event.preventDefault();
      try {localStorage.setItem(key,JSON.stringify(rules));setMessage("Pesos salvos neste navegador.");}
      catch {setMessage("Não foi possível guardar os pesos neste navegador.");}
    }}>
      {boards.map(board=><fieldset key={board} className="flex flex-wrap gap-3">
        <legend className="font-bold">{board}</legend>
        {(["hit","miss"] as const).map(field=><label key={field}>{field==="hit"?"Pontos por acerto":"Desconto por erro"} <input
          className="min-h-11 w-24 rounded-lg border bg-card px-2" type="number" required min="0" max="100" step="0.01"
          defaultValue={ruleFor(rules,board)[field]} onChange={e=>{
            const value=e.currentTarget.valueAsNumber;
            setMessage("");
            if(e.currentTarget.validity.valid) setRules(prev=>({...prev,[board]:{...ruleFor(prev,board),[field]:value}}));
          }}/></label>)}
      </fieldset>)}
      <p className="font-bold">Nota simulada <output>{examScore(items,rules).toLocaleString("pt-BR")}</output></p>
      <button type="submit" className="ghost-button">Salvar pesos</button>
      <p role="status">{message}</p>
    </form>
  </details>;
}
