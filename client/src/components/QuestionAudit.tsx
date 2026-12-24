import {useState} from "react";
import {trpc} from "@/lib/trpc";
export function QuestionAudit({send,pending}:{send:(id:number)=>void;pending:boolean}){
 const [open,setOpen]=useState(false);
 const [offset,setOffset]=useState(0);
 const audit=trpc.admin.questions.audit.useQuery({offset},{enabled:open,staleTime:60000,refetchOnWindowFocus:false});
 return <details className="shell-card mb-5 p-4" onToggle={e=>setOpen(e.currentTarget.open)}>
   <summary className="cursor-pointer font-semibold">Qualidade das questões · revisão ROOT</summary>
   <p className="my-3 text-sm">O diagnóstico sinaliza possíveis problemas. Compare o texto original antes de enviar. Nenhuma questão é excluída.</p>
   {audit.isLoading?<p role="status">Analisando o acervo…</p>:audit.isError?<button className="ghost-button" onClick={()=>audit.refetch()}>Tentar novamente</button>:audit.data&&<>
     <div className="flex flex-wrap items-center justify-between gap-2">
       <p role="status">{audit.data.total} questões sinalizadas</p>
       <button className="ghost-button" disabled={audit.isFetching} onClick={()=>audit.refetch()}>Atualizar diagnóstico</button>
     </div>
     {audit.data.items.map(q=><article key={q.id} className="my-3 border-t pt-3">
       <strong>#{q.id} · {q.reasons.join(" · ")}</strong>
       <p className="my-2 break-words text-sm">{q.excerpt}</p>
       {q.status==="review"?"Na fila de revisão":<button className="ghost-button" disabled={pending} onClick={()=>{
         if(window.confirm("Enviar a questão #"+q.id+" para revisão? Ela sairá de circulação até nova publicação."))send(q.id);
       }}>Enviar para revisão</button>}
     </article>)}
     <nav aria-label="Resultados do diagnóstico" className="flex flex-wrap items-center gap-3">
       <button className="ghost-button" disabled={!offset} onClick={()=>setOffset(offset-15)}>Anterior</button>
       <span>Página {1+offset/15}</span>
       <button className="ghost-button" disabled={offset+15>=audit.data.total} onClick={()=>setOffset(offset+15)}>Próxima</button>
     </nav>
   </>}
 </details>;
}
