import {useState,type ReactNode} from "react";
import {trpc} from "@/lib/trpc";
import {toast} from "sonner";

type Row={id:number;status:string;year:number|null;contentIds:number[];annulment?:string|null};
export function QuestionPage<T extends Row>({rows,children}:{rows:T[];children:(row:T)=>ReactNode}){
  const [index,select]=useState(0);
  const [annulled,filter]=useState(false);
  const result=annulled?rows.filter(row=>row.annulment):rows;
  const count=Math.max(1,Math.ceil(result.length/20));
  const page=Math.min(index,count-1);
  function download(){
    // Apenas identificadores, números e estados do sistema. Nenhum texto livre da planilha.
    const lines=["questao;status;ano;aulas",...result.map(q=>
      [q.id,q.annulment?"anulada":q.status,q.year??"",q.contentIds.join("|")].join(";"))];
    const url=URL.createObjectURL(new Blob(["\uFEFF"+lines.join("\r\n")],{type:"text/csv;charset=utf-8"}));
    const link=document.createElement("a");
    link.href=url;link.download="inventario-questoes.csv";link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <>
    <label className="flex min-h-11 items-center gap-2 text-sm">
      <input type="checkbox" checked={annulled} onChange={e=>{filter(e.target.checked);select(0);}}/>
      Somente anuladas
    </label>
    <nav className="grid grid-cols-2 items-center gap-2 text-sm sm:flex sm:flex-wrap" aria-label="Páginas de questões">
      <span className="col-span-2 sm:mr-auto" role="status">{result.length} {result.length===1?"item":"itens"} · Página {page+1} de {count}</span>
      <button className="ghost-button" disabled={!page} onClick={()=>select(page-1)}>Anterior</button>
      <button className="ghost-button" disabled={page+1>=count} onClick={()=>select(page+1)}>Próxima</button>
      <button className="ghost-button col-span-2" disabled={!result.length} onClick={download}>Exportar inventário CSV</button>
    </nav>
    {result.length===0?<p>Nenhuma questão anulada nos filtros atuais.</p>:
      result.slice(page*20,page*20+20).map(children)}
  </>;
}

export function Annulment({question,pending}:{question:Row;pending:boolean}){
  const [reason,change]=useState("");
  const cache=trpc.useUtils();
  const annul=trpc.admin.questions.annul.useMutation({
    onSuccess:async()=>{
      toast.success("Questão anulada. As tentativas anteriores foram mantidas.");
      await Promise.all([cache.admin.questions.invalidate(),cache.admin.auditLogs.invalidate(),cache.study.questions.invalidate()]);
    },
  });
  if(question.annulment)return <p className="mt-3 break-words rounded-lg border p-3 text-sm"><strong>Anulada</strong> · {question.annulment}</p>;
  if(question.status!=="published")return null;
  return <details className="mt-2 text-sm">
    <summary className="cursor-pointer font-semibold">Registrar anulação</summary>
    <p>A questão sairá de novas sessões. As respostas, notas e vínculos anteriores serão mantidos.</p>
    <label>Decisão da banca ou justificativa
      <textarea className="mt-1 block w-full rounded-lg border p-2" value={reason} maxLength={1000} onChange={e=>change(e.target.value)}/>
    </label>
    <button type="button" className="ghost-button mt-2" disabled={pending||annul.isPending||reason.trim().length<8}
      onClick={()=>{if(window.confirm("Anular a questão #"+question.id+" para novas sessões?"))annul.mutate({id:question.id,reason});}}>
      Confirmar anulação
    </button>
    {annul.isError&&<p role="alert">{annul.error.message}</p>}
  </details>;
}
