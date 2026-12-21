import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Check, History } from "lucide-react";
import type { SimulationRecord } from "@/lib/studyEngine";

const day=(date:string)=>new Date(date).toLocaleDateString("pt-BR",{timeZone:"America/Sao_Paulo"});
const score=(item:SimulationRecord)=>item.total?Math.round(item.correct*100/item.total):0;

export function AttemptHistory({items,count,formatTime}:{count?:number;items:SimulationRecord[];formatTime:(n:number)=>string}){
  const [chosen,setChosen]=useState<string[]>([]);
  const [limit,setLimit]=useState(12);
  const [older,append]=useState<SimulationRecord[]>([]);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState(false);
  const utils=trpc.useUtils();
  const recent=[...items].reverse().concat(older);
  const total=Math.max(count??0,recent.length);
  async function more(){
    if(limit<recent.length){setLimit(limit+12);return;}
    const last=recent.at(-1);
    if(!last)return;
    setLoading(true);setError(false);
    try{
      const rows=await utils.study.historyPage.fetch({id:last.id,date:last.date});
      if(!rows.length)throw Error("Histórico atualizado");
      append([...older,...rows]);setLimit(limit+12);
    }catch{setError(true);}finally{setLoading(false);}
  }
  const comparing=[...recent].reverse().filter(item=>chosen.includes(item.id));
  const [previous,current]=comparing;
  const comparison=trpc.study.compare.useQuery({beforeId:previous?.id??"",afterId:current?.id??""},{enabled:!!current,staleTime:60000});
  const difference=current?score(current)-score(previous):0;
  return <div className="nc-history space-y-5">
    <header><p className="eyebrow">Evolução da conta</p>
      <h2 className="font-display mt-2 text-3xl font-bold">Histórico de simulados</h2>
      <p>{total} {total===1?"tentativa registrada":"tentativas registradas"}. Selecione duas para comparar.</p>
    </header>
    {current&&<section className="shell-card space-y-3 p-5" aria-label="Comparação das tentativas">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-lg font-bold">Comparação de desempenho</h3>
        <button className="ghost-button" onClick={()=>setChosen([])}>Limpar comparação</button>
      </div>
      {comparing.map(item=><div key={item.id} className="nc-result">
        <span>{day(item.date)} · {item.correct} de {item.total}</span>
        <progress aria-label={"Aproveitamento em "+day(item.date)} value={score(item)} max={100}/><b>{score(item)}%</b>
      </div>)}
      <p>{difference===0?"Mesmo percentual de acertos.":(difference>0?"Aumento":"Queda")+" de "+Math.abs(difference)+" pontos percentuais na tentativa mais recente."} Os conteúdos e a dificuldade das provas podem variar.</p>
      {comparison.isFetching?<p role="status">Conferindo as questões…</p>:comparison.isError?
        <button type="button" className="ghost-button" onClick={()=>void comparison.refetch()}>Tentar comparar itens novamente</button>:
        !comparison.data?.items.length?<p>Sem questões com versão equivalente confirmada.</p>:
        <details className="rounded-xl border p-3">
          <summary className="cursor-pointer font-semibold">{comparison.data.sameSet?"Mesmo conjunto de questões":"Questões em comum"} · {comparison.data.items.length}</summary>
          <p className="my-3 text-sm">Tempo com a questão em tela no modo prova. A duração total também inclui pausas.</p>
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Posição, resultado e tempo ativo por tentativa</caption>
            <thead><tr><th scope="col">Item</th><th scope="col">Anterior</th><th scope="col">Recente</th></tr></thead>
            <tbody>{comparison.data.items.map(({position,previousPosition,beforeMs,afterMs,beforeCorrect,afterCorrect})=>
              <tr className="border-t" key={position}><th scope="row">{previousPosition===position?position:previousPosition+" → "+position}</th>
              <Result correct={beforeCorrect} ms={beforeMs}/><Result correct={afterCorrect} ms={afterMs}/></tr>)}</tbody>
          </table>
        </details>}
    </section>}
    {total===0?<section className="shell-card space-y-3 p-6">
      <History/><h3 className="text-xl font-bold">Seu histórico começa no primeiro simulado</h3>
      <p>Consulte aqui o tempo e o desempenho por bloco e disciplina assim que concluir uma prova.</p>
    </section>:<ol className="space-y-3">
      {recent.slice(0,limit).map((item,index)=>{
        const selected=chosen.includes(item.id);
        return <li key={item.id} className="shell-card">
          <div className="nc-record">
            <label><input type="checkbox" aria-label={"Comparar tentativa "+(total-index)} checked={selected}
              disabled={!selected&&chosen.length===2} onChange={()=>setChosen(selected?chosen.filter(id=>id!==item.id):[...chosen,item.id])}/>
              <span><strong>Simulado {total-index}</strong><small>{day(item.date)}</small></span>
            </label>
            <div><strong>{item.correct} / {item.total}</strong><small>Acertos</small></div>
            <div><strong>{formatTime(item.elapsedSeconds)}</strong><small>Tempo</small></div>
            <strong className="nc-percent">{score(item)}%</strong>
          </div>
          <details><summary>Resultados por disciplina e bloco</summary>
            <p className="flex items-center gap-2"><Check size={16}/>Concluído · {item.errors} {item.errors===1?"erro":"erros"}</p>
            {[...Object.entries(item.byDiscipline),...Object.entries(item.byBlock).map(([name,row])=>["Bloco "+name,row] as const)].filter(([,row])=>row.total>0).map(([name,row],i)=>
              <div className="nc-result" key={i}><span>{name}</span><progress aria-label={name} value={row.correct} max={row.total}/><b>{row.correct}/{row.total}</b></div>)}
          </details>
        </li>;
      })}
    </ol>}
    {error&&<p role="alert">Histórico indisponível. Tente novamente ou recarregue a página.</p>}
    {total>limit&&<button className="ghost-button" disabled={loading} onClick={more}>{loading?"Consultando…":"Ver mais tentativas"}</button>}
  </div>;
}

function Result({correct,ms}:{correct:boolean|null;ms:number|null}){
  return <td className="py-3">
    {correct===null?"Sem nota":correct?"Acerto":"Erro"}
    <small className="block tabular-nums">{ms===null?"Sem tempo":(ms/1000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" s"}</small>
  </td>;
}
