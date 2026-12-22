import {useEffect,useLayoutEffect,useRef,useState} from "react";
import {getDocument,GlobalWorkerOptions,type PDFDocumentProxy} from "pdfjs-dist/legacy/build/pdf.mjs";
import workerUrl from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url";

GlobalWorkerOptions.workerSrc=workerUrl;

type Props={
  material:string;
  page:number;
  zoom:number;
  onPage:(number:number)=>void;
  onError:()=>void;
};

function Sheet({pdf,number,width,onError}:{pdf:PDFDocumentProxy;number:number;width:number;onError:()=>void}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const [text,setText]=useState<string>();
  useEffect(()=>{
    let disposed=false;
    let cancel=()=>{};
    const draw=async()=>{
      const page=await pdf.getPage(number);
      if(disposed||!canvas.current)return;
      const size=page.getViewport({scale:1});
      // Limita a memória de rasterização em telas grandes e no zoom máximo.
      const scale=Math.min(width*Math.min(devicePixelRatio,2)/size.width,Math.sqrt(3500000/(size.width*size.height)));
      const viewport=page.getViewport({scale});
      canvas.current.width=Math.ceil(viewport.width);
      canvas.current.height=Math.ceil(viewport.height);
      const job=page.render({canvas:canvas.current,viewport});
      cancel=()=>job.cancel();
      await job.promise;
      if(disposed)return;
      const content=await page.getTextContent();
      if(!disposed)setText(content.items.flatMap(item=>"str" in item?[item.str+(item.hasEOL?"\n":" ")]:[]).join("").trim());
      page.cleanup();
    };
    void draw().catch(()=>{if(!disposed)onError();});
    return ()=>{disposed=true;cancel();};
  },[pdf,number,width,onError]);
  return <>
    <canvas className="h-full w-full object-contain" ref={canvas} role="img" aria-label={"Página "+number+" da apostila"}/>
    <div className="absolute inset-x-0 bottom-0 flex h-12 items-center gap-3 bg-card px-3 text-sm">
      <span>Página {number}</span>
      {text===undefined?<span role="status">Carregando…</span>:text?
        <details className="group">
          <summary className="cursor-pointer font-semibold underline">Texto da página {number}</summary>
          <p tabIndex={0} className="absolute inset-x-0 bottom-full max-h-[40vh] select-text overflow-auto whitespace-pre-wrap break-words border bg-card p-4 text-base leading-7">{text}</p>
        </details>:<span>Sem texto extraível</span>}
    </div>
  </>;
}

export function PdfDocumentView({material,page,zoom,onPage,onError}:Props){
  const [pdf,setPdf]=useState<PDFDocumentProxy>();
  const [width,setWidth]=useState(0);
  const [ratio,setRatio]=useState(1.414);
  const scroll=useRef<HTMLDivElement>(null);
  const observed=useRef(0);
  useEffect(()=>{
    let disposed=false;
    const task=getDocument({url:material,disableAutoFetch:true,disableStream:true,maxImageSize:24000000});
    void task.promise.then(async doc=>{
      if(disposed)return;
      if(doc.numPages>9999)throw Error("Apostila extensa");
      const size=(await doc.getPage(1)).getViewport({scale:1});
      if(!disposed){setRatio(Math.min(2,Math.max(.5,size.height/size.width)));setPdf(doc);}
    }).catch(()=>{if(!disposed)onError();});
    return ()=>{disposed=true;void task.destroy().catch(()=>{});};
  },[material,onError]);
  useLayoutEffect(()=>{
    const target=scroll.current!;
    const measure=()=>setWidth(target.clientWidth);
    measure();
    const observer=new ResizeObserver(measure);
    observer.observe(target);
    return ()=>observer.disconnect();
  },[]);
  const sheetWidth=Math.ceil(width*zoom/100);
  const height=Math.max(160,Math.ceil(sheetWidth*ratio))+48;
  const current=pdf?Math.min(pdf.numPages,page):page;
  const previousHeight=useRef(0);
  useLayoutEffect(()=>{
    if(!pdf||!scroll.current||!width)return;
    if(current!==observed.current||height!==previousHeight.current){
      scroll.current.scrollTop=(current-1)*height;
      previousHeight.current=height;
      observed.current=current;
    }
    if(page!==current)onPage(current);
  },[pdf,width,current,page,height,onPage]);
  return <div ref={scroll} tabIndex={0} role="region" aria-label="Páginas da apostila"
    className="h-[65vh] min-h-48 w-full overflow-auto overscroll-contain rounded-xl border bg-secondary"
    onScroll={event=>{
      if(!pdf)return;
      const next=Math.min(pdf.numPages,1+Math.floor((event.currentTarget.scrollTop+1)/height));
      if(next!==observed.current){observed.current=next;onPage(next);}
    }}>
    {pdf&&width>0?<div className="relative mx-auto" style={{width:sheetWidth,height:(pdf.numPages-1)*height+Math.max(height,scroll.current?.clientHeight??0)}}>
      {Array.from({length:4},(_,i)=>current+i-1).filter(n=>n>0&&n<=pdf.numPages).map(n=>
        <div key={n} className="absolute left-0 w-full border-b bg-white pb-12" style={{top:(n-1)*height,height}}>
          <Sheet pdf={pdf} number={n} width={sheetWidth} onError={onError}/>
        </div>)}
    </div>:<p role="status" className="p-4">Abrindo apostila…</p>}
  </div>;
}
