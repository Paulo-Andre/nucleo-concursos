import {LessonTitle} from "./LessonSummary";
import { ArrowRight, BookOpen, CalendarDays, ChevronRight, ListChecks, RotateCcw, Target } from "lucide-react";
import type { StudyState } from "@/lib/studyEngine";
import { brazilStudyDayKey } from "@shared/brazilStudyDay";

type Lesson={id:number;title:string;disciplineName:string;progress?:{status:string;lastOpenedAt:string}|null};
export type TodayProps={
 lessons:Lesson[];open:(id:number)=>void;plan:()=>void;library:()=>void;bank:()=>void;
};
type Activities=TodayProps & {
 count:number;goal:number;due:number;review:()=>void;state:StudyState;
 topic?:{title:string;reason:string;run:()=>void};
};
export function StudyToday({lessons,open,library,bank,plan,review,count,goal,due,topic,state}:Activities){
 const pend=lessons.filter(l=>l.progress?.status!=="completed");
 const current=pend.filter(l=>l.progress?.lastOpenedAt).sort((a,b)=>Date.parse(b.progress!.lastOpenedAt)-Date.parse(a.progress!.lastOpenedAt))[0]??pend[0];
 const progress=lessons.length?Math.round(100*(1-pend.length/lessons.length)):0;
 const today=brazilStudyDayKey();
 const active=new Set(state.answers.map(a=>brazilStudyDayKey(new Date(a.answeredAt))));
 const sessions=Array.from({length:7},(_,index)=>new Date(Date.parse(today)-(6-index)*86400000));
 const date=new Intl.DateTimeFormat("pt-BR",{weekday:"long",day:"numeric",month:"long",timeZone:"UTC"}).format(new Date(today));
 return <section className="today" aria-labelledby="today-heading">
   <header className="today-heading">
     <div><p className="nc-caption">{date}</p><h2 id="today-heading">Seu estudo de hoje</h2></div>
     <button className="ghost-button" onClick={plan}><CalendarDays size={17}/>Meu plano</button>
   </header>
   <div className="today-grid">
     <section className="today-course">
       <div className="today-art" aria-hidden="true"><svg viewBox="0 0 220 230" fill="none">
         {[0,1,2,3,4,5,6,7].map(i=><path key={i} d={`M 10 ${76+13*i} l 96 -54 96 54 -96 54 Z`} stroke="currentColor" strokeWidth="1.5" opacity={1-i*.09}/>)}
         <path d="M10 76 106 22l96 54-96 54L10 76Z" fill="currentColor" opacity=".17"/>
         <path d="m69 56 38 21 36-21v38l-36 21-38-21Z" fill="currentColor"/>
         <path d="M107 77v38" stroke="#0c3954" strokeWidth="2"/>
       </svg></div>
       <p className="nc-caption"><BookOpen size={17}/>{current?.progress?"Continue de onde parou":current?"Próxima aula":"Biblioteca"}</p>
       <h3>{current?<LessonTitle title={current.title}/>:(lessons.length?"Trilha concluída":"Explore o curso")}</h3>
       <p>{current?.disciplineName || "Consulte os materiais disponíveis."}</p>
       <button className="today-cta" onClick={()=>current?open(current.id):library()}>{!current?"Abrir biblioteca":current.progress?"Continuar aula":"Começar aula"}<ArrowRight size={18}/></button>
       {lessons.length>0&&<div className="today-foot"><div className="flex justify-between gap-3"><span>{lessons.length-pend.length} de {lessons.length} aulas concluídas</span><strong>{progress}%</strong></div>
       <progress aria-label="Progresso no curso" max={lessons.length} value={lessons.length-pend.length}/></div>}
     </section>
     <section className="today-goal shell-card">
       <h3>Meta de questões</h3>
       <div className="today-total">
         <div className="today-ring" style={{background:`conic-gradient(var(--nc-success) ${Math.min(100,100*count/goal)}%,var(--secondary) 0)`}}>
           <span>{Math.min(100,Math.round(count/goal*100))}%</span>
         </div>
         <div><strong>{count} <span>/ {goal}</span></strong><p>{count>=goal?"Meta atingida":"Respondidas hoje"}</p></div>
       </div>
       <ol aria-label="Prática nos últimos sete dias" className="today-week">{sessions.map(d=>{
         const key=d.toISOString().slice(0,10);
         return <li key={key} data-active={active.has(key)} aria-current={key===today?"date":undefined}>
           <span aria-hidden="true">{d.toLocaleDateString("pt-BR",{weekday:"short",timeZone:"UTC"}).slice(0,3)}</span>
           <span className="sr-only">{key} · {active.has(key)?"Com respostas":"Sem respostas"}</span>
           <b aria-hidden="true">{d.getUTCDate()}</b></li>;
       })}</ol>
     </section>
   </div>
   <div className="today-actions">
     <button className="shell-card" onClick={due?review:topic?.run??bank}>
       <span className="nc-symbol">{due?<RotateCcw/>:<Target/>}</span>
       <span><small>{due?"Revisão espaçada":"Prática recomendada"}</small>
       <strong>{due?`${due} ${due===1?"revisão pendente":"revisões pendentes"}`:topic?.title??"Banco de questões"}</strong>
       <span>{due?"Retome os itens agendados para hoje.":topic?.reason??"Escolha uma disciplina para praticar."}</span></span>
       <ChevronRight size={19}/>
     </button>
     <button className="shell-card" onClick={due?topic?.run??bank:review}>
       <span className="nc-symbol">{due?<ListChecks/>:<RotateCcw/>}</span>
       <span><small>{due?"Prática recomendada":"Revisão espaçada"}</small>
       <strong>{due?topic?.title??"Banco de questões":"Revisões em dia"}</strong>
       <span>{due?topic?.reason??"Escolha uma disciplina.":"Consulte seus itens de revisão."}</span></span>
       <ChevronRight size={19}/>
     </button>
   </div>
 </section>;
}
