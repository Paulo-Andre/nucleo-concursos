import {useReaderSync} from "@/lib/useReaderSync";
import {useStudyPreference} from "@/lib/useStudyPreference";
import {LessonTitle} from "./LessonSummary";
import {memo,useEffect,useLayoutEffect,useRef,useState,type ReactNode,type CSSProperties} from "react";
import { BookOpen,Bookmark,ChevronLeft,ChevronRight,Highlighter,Maximize2,Minimize2,NotebookPen,Paperclip,Settings2,X } from "lucide-react";
import {anchor,parsePosition,readingProgress,type Mark,type Position} from "@/lib/lessonPosition";
import {LessonResources,safeLessonResourceUrl,type LessonResourceData} from "./LessonResources";
import {RichContentBody} from "./RichContentBody";

const LessonText=memo(RichContentBody);
type Props={
  storageKey:string;scope:string;courseId:string;
  content:LessonResourceData & {objective?:string|null;body?:string|null;description?:string|null;disciplineName:string};
  notes:ReactNode;
  previous?:()=>void;next?:()=>void;close:()=>void;complete:()=>void;
  completeLabel:string;completed:boolean;saving:boolean;practice?:()=>void;count:number;
};
function stored(key:string){try{return localStorage.getItem(key);}catch{return null;}}
function rangeAt(container:HTMLElement,mark:Mark){
 const nodes=document.createTreeWalker(container,NodeFilter.SHOW_TEXT);
 let offset=0,found=false;
 const range=new Range();
 for(let node=nodes.nextNode();node;node=nodes.nextNode()){
   const end=offset+(node.textContent?.length??0);
   if(!found&&mark.start>=offset&&mark.start<end){range.setStart(node,mark.start-offset);found=true;}
   if(found&&mark.end<=end){range.setEnd(node,mark.end-offset);return range;}
   offset=end;
 }
 return null;
}
export function LessonStudio({scope,courseId,content,storageKey,notes,previous,next,close,complete,completeLabel,completed,saving,practice,count}:Props){
 const dialog=useRef<HTMLDialogElement>(null);
 const article=useRef<HTMLDivElement>(null);
 const body=useRef<HTMLDivElement>(null);
 const [position,setPosition]=useState(()=>parsePosition(stored(storageKey)));
 const [menu,setMenu]=useState("");
 const [focus,setFocus]=useState(false);
 const [feedback,setFeedback]=useState("");
 const [outline,setOutline]=useState<HTMLElement[]>([]);
 const [selection,setSelection]=useState<Mark|null>(null);
 const [style,saveStyle]=useStudyPreference(scope,courseId,"readerStyle");
 const fallback={size:Number(stored("nc-reader-size"))||18,leading:Number(stored("nc-reader-leading"))||1.8,paper:stored("nc-reader-paper")==="yes"};
 const {size,leading,paper}=(()=>{
   try{return style?JSON.parse(style) as typeof fallback:fallback;}catch{return fallback;}
 })();
 const setSize=(size:number)=>saveStyle(JSON.stringify({size,leading,paper}));
 const setLeading=(leading:number)=>saveStyle(JSON.stringify({size,leading,paper}));
 const setPaper=(paper:boolean)=>saveStyle(JSON.stringify({size,leading,paper}));
 const [media,setMedia]=useState(false);
 const hasMedia=!!(safeLessonResourceUrl(content.videoUrl)||safeLessonResourceUrl(content.materialUrl));
 const selected=position.marks;
 const last=useRef(position);
 const syncPosition=useReaderSync(storageKey,"text",raw=>{
   last.current=parsePosition(raw,body.current?.textContent??"");
   setPosition(last.current);
   go(last.current.progress);
 });
 function save(value:Position) {
   value={...value,peak:Math.max(value.progress,last.current.peak??0)};
   syncPosition.current(JSON.stringify(value));
   last.current=value;
   setPosition(value);
   try {localStorage.setItem(storageKey,JSON.stringify(value));}
   catch {setFeedback("Não foi possível salvar o progresso neste navegador.");}
 }
 function go(percent:number){
   const el=article.current;
   if(el)el.scrollTop=(el.scrollHeight-el.clientHeight)*percent;
 }
 function switchMenu(name:string){
   setMenu(old=>old===name?"":name);
   if(name==="Materiais")setMedia(true);
 }
 function move(fn?:()=>void){
   if(!fn)return;
   if(dialog.current?.querySelector('[data-unsaved="true"]')&&!window.confirm("Sair da aula sem salvar as alterações da anotação?"))return;
   fn();
 }
 useLayoutEffect(()=>{
   const el=dialog.current!;
   const previousOverflow=document.body.style.overflow;
   el.showModal();
   document.body.style.overflow="hidden";
   const text=body.current!;
   setOutline(Array.from(text.querySelectorAll<HTMLElement>("h1,h2,h3,h4")).filter(el=>el.textContent?.trim()));
   last.current=parsePosition(stored(storageKey),text.textContent??"");
   setPosition(last.current);
   go(last.current.progress);
   const sync=()=>{
     const selected=window.getSelection();
     if(!selected?.rangeCount||selected.isCollapsed)return;
     const range=selected.getRangeAt(0);
     if(!text.contains(range.commonAncestorContainer))return;
     const before=document.createRange();
     before.selectNodeContents(text);
     before.setEnd(range.startContainer,range.startOffset);
     const start=before.toString().length;
     setSelection(anchor(text.textContent??"",start,start+range.toString().length));
   };
   document.addEventListener("selectionchange",sync);
   return ()=>{
     document.removeEventListener("selectionchange",sync);
     document.body.style.overflow=previousOverflow;
     el.close();
   };
 },[storageKey]);
 useEffect(()=>{
   const el=article.current!;
   let frame=0;
   function update(){
     cancelAnimationFrame(frame);
     frame=requestAnimationFrame(()=>{
       const progress=readingProgress(el.scrollTop,el.clientHeight,el.scrollHeight);
       if(Math.abs(progress-last.current.progress)>.002||progress===1||progress===0)save({...last.current,progress});
     });
   }
   el.addEventListener("scroll",update,{passive:true});
   return ()=>{el.removeEventListener("scroll",update);cancelAnimationFrame(frame);};
 },[storageKey]);
 useEffect(()=>{
   if(!("highlights" in CSS)||typeof Highlight==="undefined")return;
   const ranges=selected.map(m=>rangeAt(body.current!,m)).filter((r):r is Range=>!!r);
   CSS.highlights.set("nc-mark",new Highlight(...ranges));
   return ()=>{CSS.highlights.delete("nc-mark");};
 },[selected]);
 useEffect(()=>{
   try{
     localStorage.setItem("nc-reader-size",String(size));
     localStorage.setItem("nc-reader-leading",String(leading));
     localStorage.setItem("nc-reader-paper",paper?"yes":"no");
   }catch{setFeedback("Preferências mantidas durante a leitura.");}
 },[size,leading,paper]);
 const tools=[
   {name:"Sumário",icon:BookOpen},
   {name:"Leitura",icon:Settings2},
   {name:"Marcadores",icon:Bookmark},
   {name:"Anotações",icon:NotebookPen},
   ...(hasMedia?[{name:"Materiais",icon:Paperclip}]:[])
 ];
 const pct=Math.round(position.progress*100);
 return <dialog ref={dialog} className="nc-reader" aria-labelledby="reader-title" data-focus={focus} data-paper={paper}
     onCancel={e=>{e.preventDefault();if(menu)setMenu("");else if(focus)setFocus(false);else move(close);}}>
   <header>
     <div><p className="nc-caption">{content.disciplineName}</p><h2 tabIndex={0} id="reader-title"><LessonTitle title={content.title}/></h2></div>
     <button aria-label="Modo de concentração" title="Modo de concentração" aria-pressed={focus} onClick={()=>{setFocus(!focus);setMenu("");}}>{focus?<Minimize2/>:<Maximize2/>}</button>
     <button aria-label="Fechar aula" onClick={()=>move(close)}><X/></button>
   </header>
   <progress value={position.progress} max={1} aria-label="Posição de leitura" />
   {!focus&&<nav aria-label="Ferramentas da aula">
     {tools.map(({name,icon:Icon})=><button key={name} onClick={()=>switchMenu(name)} aria-expanded={menu===name}><Icon size={17}/>{name}{name==="Materiais"&&<small aria-hidden="true"> · {[safeLessonResourceUrl(content.videoUrl)&&"Vídeo",safeLessonResourceUrl(content.materialUrl)&&"PDF"].filter(Boolean).join(" + ")}</small>}</button>)}
     <button aria-label="Destacar seleção" disabled={!selection} onMouseDown={e=>e.preventDefault()} onClick={()=>{
       if(!selection)return;
       if(selected.length>=100){setFeedback("Limite de 100 destaques por aula.");return;}
       if(!selected.some(m=>m.start===selection.start&&m.end===selection.end))save({...position,marks:[...selected,selection]});
       window.getSelection()?.removeAllRanges();setSelection(null);setFeedback("Trecho guardado em Marcadores.");
     }}><Highlighter size={17}/>Destacar</button>
   </nav>}
   {feedback&&<p className="nc-feedback" role="status">{feedback}<button onClick={()=>setFeedback("")} aria-label="Dispensar aviso"><X size={16}/></button></p>}
   <div className="reader-work">
     <div ref={article} className="reader-scroll" tabIndex={0} role="region" aria-label="Leitura da aula">
       <div className="reader-copy" style={{"--read-size":size+"px","--read-leading":leading} as CSSProperties}>
         {content.objective&&<div className="reader-objective"><strong>Objetivo da aula</strong><p>{content.objective}</p></div>}
         <div ref={body}>{content.body?.trim()?<LessonText body={content.body}/>:<p>{content.description||"Consulte os recursos desta aula."}</p>}</div>
         {practice&&<button className="action-button mt-6" onClick={()=>move(practice)}>Praticar com {count} {count===1?"questão":"questões"}</button>}
       </div>
     </div>
     <aside hidden={!menu} aria-label="Ferramenta selecionada">
       <div className="reader-panel-title"><h3>{menu}</h3><button aria-label="Fechar ferramenta" onClick={()=>setMenu("")}><X size={18}/></button></div>
       {menu==="Sumário"&&<nav aria-label="Sumário da aula">
          <button onClick={()=>{go(0);setMenu("");}}>Início da aula</button>
          {outline.map((el,i)=><button key={i} onClick={()=>{el.scrollIntoView({block:"start"});setMenu("");}}>{el.textContent}</button>)}
          {!outline.length&&<p>Aula em seção única.</p>}
       </nav>}
       {menu==="Leitura"&&<>
         <label>Tamanho da fonte<select value={size} onChange={e=>setSize(Number(e.target.value))}>{[16,18,20,22,24,28].map(n=><option key={n} value={n}>{n} px</option>)}</select></label>
         <label>Espaçamento<select value={leading} onChange={e=>setLeading(Number(e.target.value))}>{[1.5,1.8,2,2.3].map(n=><option key={n}>{n}</option>)}</select></label>
         <button className="ghost-button" aria-pressed={paper} onClick={()=>setPaper(!paper)}>Papel confortável</button>
       </>}
       {menu==="Marcadores"&&<>
         <p>Posições e destaques ficam neste navegador. Selecione um trecho e use Destacar.</p>
         <button className="action-button" disabled={position.bookmarks.length>=50} onClick={()=>{
           save({...position,bookmarks:[...new Set([...position.bookmarks,position.progress])].sort((a,b)=>a-b)});
         }}>Marcar posição · {pct}%</button>
         {position.bookmarks.map((item,i)=><div className="reader-row" key={item}>
           <button onClick={()=>{go(item);setMenu("");}}>Posição {Math.round(item*100)}%</button>
           <button aria-label={"Remover posição "+(i+1)} onClick={()=>save({...position,bookmarks:position.bookmarks.filter(b=>b!==item)})}><X size={16}/></button>
         </div>)}
         {selected.map((m,i)=><div className="reader-row" key={m.start+"-"+m.end}>
           <button onClick={()=>{
             const range=rangeAt(body.current!,m);
             if(range){const el=article.current!;el.scrollTop+=range.getBoundingClientRect().top-el.getBoundingClientRect().top-48;}
             setMenu("");
           }}>{body.current?.textContent?.slice(m.start,Math.min(m.end,m.start+100))}</button>
           <button aria-label={"Remover destaque "+(i+1)} onClick={()=>save({...position,marks:selected.filter(item=>item!==m)})}><X size={16}/></button>
         </div>)}
       </>}
       <div hidden={menu!=="Anotações"}>{notes}</div>
       {media&&menu==="Materiais"&&<LessonResources content={content}/>}
     </aside>
   </div>
   {!focus&&<footer>
     <button type="button" aria-label="Aula anterior" disabled={!previous} onClick={()=>move(previous)}><ChevronLeft/><span>Anterior</span></button>
     <small>{pct}% lido</small>
     <button type="button" className="action-button" disabled={saving||completed} onClick={complete}>{completed?"Aula concluída":saving?"Salvando…":completeLabel}</button>
     <button type="button" aria-label="Próxima aula" disabled={!next} onClick={()=>move(next)}><span>Próxima</span><ChevronRight/></button>
   </footer>}
 </dialog>;
}
