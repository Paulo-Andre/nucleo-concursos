import {formatBrazilDate} from "@shared/brazilStudyDay";
import {useStudyPreference} from "@/lib/useStudyPreference";
import {readScoreVersions,scoreVersions} from "@shared/scoreVersions";
import { useState } from "react";
import type { Attempt } from "@/lib/attempt";
import { boardName, examScore, ruleFor, type Rules } from "@/lib/examScore";

export function ScoreCalculator({attempt,scope,courseId}:{attempt:Attempt;scope:string;courseId:string}) {
  const key=scope+":scoreRules";
  const [legacy]=useState<Rules>(()=>{
    try {
      const raw = JSON.parse(localStorage.getItem(key)??"{}");
      return raw && typeof raw==="object" && !Array.isArray(raw) ? raw : {};
    } catch {return {};}
  });
  const [raw,store,sync]=useStudyPreference(scope,courseId,"scores","[]");
  const versions=readScoreVersions(raw);
  const [revision,setRevision]=useState(0);
  const [draft,setRules]=useState<Rules>();
  const rules=draft??versions[0]?.rules??legacy;
  const [url,setUrl]=useState<string>();
  const source=url??versions[0]?.source??"";
  const [message,setMessage]=useState("");
  const items=attempt.questions.map(q=>({banca:q.banca,correct:attempt.answers[q.id]===q.answer}));
  const boards=Array.from(new Set(items.map(q=>boardName(q.banca))));
  return <details className="my-4 rounded-xl border p-4">
    <summary className="cursor-pointer font-bold">Calcular nota por banca</summary>
    <p className="my-3 text-sm">Informe os pesos do edital. Esta simulação não muda os acertos, a experiência nem a classificação.</p>
    <form className="space-y-3" onSubmit={event=>{
      event.preventDefault();
      const history=[{rules,source,date:new Date().toISOString()},...versions].slice(0,10);
      const encoded=JSON.stringify(history);
      if(!scoreVersions.safeParse(history).success||encoded.length>48000||new TextEncoder().encode(encoded).length>60000){
        setMessage("Confira os pesos, o tamanho e a fonte pública HTTPS sem credenciais.");return;
      }
      store(encoded);
      setRules(undefined);setUrl(undefined);
      try {localStorage.setItem(key,JSON.stringify(rules));setMessage("Pesos salvos neste navegador.");}
      catch {setMessage("Não foi possível guardar os pesos neste navegador.");}
    }}>
      <label className="block">Fonte pública do edital (opcional)
        <input className="filter-control mt-1" type="url" maxLength={500} placeholder="https://" value={source}
          onChange={e=>{setUrl(e.target.value);setMessage("");}}/>
      </label>
      {boards.map(board=><fieldset key={board} className="flex flex-wrap gap-3">
        <legend className="font-bold">{board}</legend>
        {(["hit","miss"] as const).map(field=><label key={field}>{field==="hit"?"Pontos por acerto":"Desconto por erro"} <input
          className="min-h-11 w-24 rounded-lg border bg-card px-2" type="number" disabled={sync.loading||sync.saving} required min="0" max="100" step="0.01"
          key={field+revision+(versions[0]?.date??"")} defaultValue={ruleFor(rules,board)[field]} onChange={e=>{
            const value=e.currentTarget.valueAsNumber;
            setMessage("");
            if(e.currentTarget.validity.valid) setRules({...rules,[board]:{...ruleFor(rules,board),[field]:value}});
          }}/></label>)}
      </fieldset>)}
      <p className="font-bold">Nota simulada <output>{examScore(items,rules).toLocaleString("pt-BR")}</output></p>
      <button disabled={sync.loading||sync.saving} type="submit" className="ghost-button">Salvar pesos</button>
      <p role="status">{message}</p>
    </form>
    {sync.failed?<p role="alert">Sincronização pendente. Confira a versão da conta antes de continuar.</p>:
      versions.length>0&&!sync.saving&&<p role="status">Pesos disponíveis na conta.</p>}
    {versions.length>0&&<details className="mt-3">
      <summary>Últimas versões pessoais ({versions.length})</summary>
      {versions.map((v,i)=><div key={v.date+i} className="my-2 flex flex-wrap items-center gap-2 border-t pt-2">
        <time dateTime={v.date}>{formatBrazilDate(v.date,true)}</time>
        {v.source&&<a href={v.source} rel="noreferrer" target="_blank" className="underline">Consultar fonte</a>}
        <button className="ghost-button" type="button" onClick={()=>{setRevision(revision+1);setRules(v.rules);setUrl(v.source);setMessage("Versão carregada para simulação.");}}>Usar versão {versions.length-i}</button>
      </div>)}
    </details>}
  </details>;
}
