import {useReaderSync} from "@/lib/useReaderSync";
import {lazy,Suspense,useCallback, useContext, useRef, useState } from "react";
import { lookupReading, pageNote, readingKey, togglePage, visit, zoomLevels } from "@/lib/reading";
import { ReadingScope } from "./ReadingScope";

const DocumentView=lazy(()=>import("./PdfDocumentView")
  .then(module=>({default:module.PdfDocumentView}))
  .catch(()=>({default:()=> <p role="alert">Módulo indisponível. Use o leitor nativo ou abra em nova aba.</p>})));

export function PdfReader({material,title}:{material:string;title:string}) {
  const scope = useContext(ReadingScope);
  const key = scope && readingKey(scope,material);
  const reader = useRef<HTMLDivElement>(null);
  const [data,setData] = useState(()=>{
    try {return lookupReading(key ? localStorage.getItem(key) : null);}
    catch {return lookupReading(null);}
  });
  const [native,setNative]=useState(false);
  const fallback=useCallback(()=>{
    setNative(true);
    setWarning("Não foi possível abrir no leitor automático. Use os controles de página no leitor nativo.");
  },[]);
  const [warning,setWarning]=useState("");
  const [input,setInput]=useState(String(data.page));
  const sync=useReaderSync(key,"pdf-"+key?.split(":").pop(),raw=>{
    const saved=lookupReading(raw);
    setData(saved);setInput(String(saved.page));
  });
  function save(next:typeof data) {
    sync.current(JSON.stringify(next));
    setData(next);
    setInput(String(next.page));
    if (!key) return;
    try { localStorage.setItem(key,JSON.stringify(next)); setWarning(""); }
    catch { setWarning("O navegador não pôde salvar a posição. Os marcadores durarão até fechar o leitor."); }
  }
  function open(page:number) { save(visit(data,page,data.zoom)); }
  const note=data.notes?.find(n=>n.page===data.page);
  return <div ref={reader} className="mt-4 flex flex-col gap-3 overflow-auto rounded-xl bg-card p-3 text-foreground">
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <form className="flex flex-wrap items-center gap-2" onSubmit={e=>{e.preventDefault();open(Number(input));}}>
        <label>Página <input type="number" required min="1" max="9999" className="min-h-11 w-20 rounded-lg border bg-card p-2" value={input} onChange={e=>setInput(e.target.value)}/></label>
        <button className="ghost-button" type="submit">Ir</button>
      </form>
      <label>Zoom <select className="min-h-11 rounded-lg border bg-card px-2" value={data.zoom} onChange={e=>save(visit(data,data.page,Number(e.target.value)))}>
        {zoomLevels.map(n=><option key={n} value={n}>{n}%</option>)}</select></label>
      <button type="button" className="ghost-button" aria-pressed={data.marks.includes(data.page)} onClick={()=>save(togglePage(data))}>{data.marks.includes(data.page)?"Desmarcar":"Marcar"} página {data.page}</button>
      {typeof document !== "undefined" && document.fullscreenEnabled &&
        <button type="button" className="ghost-button" onClick={async()=>{
          try { if(document.fullscreenElement) await document.exitFullscreen(); else await reader.current?.requestFullscreen(); }
          catch {setWarning("A tela cheia está indisponível no navegador.");}
        }}>Alternar tela cheia</button>}
    </div>
    <button type="button" className="ghost-button self-start" onClick={()=>setNative(value=>!value)}>
      {native?"Usar leitor automático":"Usar leitor nativo"}
    </button>
    <details className="text-sm">
      <summary className="cursor-pointer font-bold">Marcadores ({data.marks.length}) e páginas recentes</summary>
      <p className="my-2">{native?"Ao rolar no leitor nativo, indique a página no controle acima para retomar depois.":"A página é salva neste navegador ao rolar a apostila."}</p>
      {Object.entries({Marcadores:data.marks,Recentes:data.recent}).map(([label,pages])=>
        <div key={label} className="flex flex-wrap items-center gap-2"><strong>{label}</strong>
          {pages.length ? pages.map(n=><button className="ghost-button" type="button" key={n} onClick={()=>open(n)}>Página {n}</button>) : "Nenhuma página"}
        </div>)}
    </details>
    {key&&<details className="space-y-3 rounded-xl border p-3 text-sm">
      <summary className="cursor-pointer font-semibold">Índice pessoal e destaques ({data.notes?.length??0})</summary>
      <p>Use o controle de página acima para indicar a origem do trecho. Estes registros ficam neste navegador.</p>
      <form className="space-y-3" key={data.page} onSubmit={e=>{
        e.preventDefault();
        const form=new FormData(e.currentTarget);
        save(pageNote(data,String(form.get("title")??""),String(form.get("quote")??"")));
      }}>
        <label className="block">Título da página {data.page}
          <input name="title" className="filter-control" maxLength={120} defaultValue={note?.title}/>
        </label>
        <label className="block">Trecho ou comentário
          <textarea name="quote" className="block w-full rounded-lg border p-2" maxLength={2000} defaultValue={note?.quote}/>
        </label>
        <button className="ghost-button" type="submit">Salvar no índice</button>
      </form>
      <ol className="divide-y" aria-live="polite">{data.notes?.map(entry=><li className="py-2" key={entry.page}>
        <button className="min-h-11 text-left font-semibold underline" type="button" onClick={()=>open(entry.page)}>
          Página {entry.page} · {entry.title||"Destaque"}
        </button>
        {entry.quote&&<blockquote className="whitespace-pre-wrap break-words border-l-4 pl-3">{entry.quote}</blockquote>}
      </li>)}</ol>
    </details>}
    {warning && <p role="status">{warning}</p>}
    {native?<iframe className="h-[65vh] w-full flex-auto rounded-lg border" title={"Apostila de " + title} src={material+"#page="+data.page+"&zoom="+data.zoom}/>:
      <Suspense fallback={<p role="status">Preparando o leitor…</p>}>
        <DocumentView material={material} page={data.page} zoom={data.zoom} onPage={open} onError={fallback}/>
      </Suspense>}
    <a href={material} target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline">Se o navegador não exibir a apostila, abrir em nova aba</a>
  </div>;
}
