import {useState} from "react";
import {BookOpen,LayoutDashboard,Map,RotateCcw,ClipboardCheck,ArrowRight} from "lucide-react";

const steps=[
 {name:"Painel",icon:LayoutDashboard,title:"Um dia de estudo",text:"Retome a aula mais recente ou comece pelas revisões que venceram."},
 {name:"Aula",icon:BookOpen,title:"Porcentagem",text:"Uma taxa de 20% significa vinte partes em cada cem. Para encontrar 20% de 150, multiplique 150 por 0,20."},
 {name:"Simulado",icon:ClipboardCheck,title:"Teste o que aprendeu",text:"Um produto de R$ 150,00 recebeu desconto de 20%. O preço final é R$ 120,00."},
 {name:"Revisão",icon:RotateCcw,title:"Recupere de memória",text:"Qual é a diferença entre o valor do desconto e o preço final? Tente explicar antes de revelar."},
 {name:"Mapa de domínio",icon:Map,title:"Matemática · Porcentagem",text:"O mapa combina questões distintas, acertos e dias de prática. Uma resposta isolada ainda não comprova domínio."},
];

export function StudyPreview(){
 const [index,setIndex]=useState(0);
 const [answer,setAnswer]=useState("");
 const current=steps[index];
 function select(i:number){setIndex(i);setAnswer("");}
 return <section className="nc-tour" aria-labelledby="tour-title">
   <div>
     <p className="nc-caption">Demonstração interativa</p>
     <h2 id="tour-title">Da primeira aula à revisão</h2>
     <div className="nc-tour-steps" role="group" aria-label="Conheça as ferramentas">
       {steps.map(({name,icon:Icon},i)=><button type="button" key={name} aria-pressed={index===i} onClick={()=>select(i)}>
         <Icon size={18} aria-hidden="true"/>{name}
       </button>)}
     </div>
   </div>
   <div className="nc-tour-page">
     <small>Exemplo de estudo · {index+1} de {steps.length}</small>
     <div aria-live="polite"><h3>{current.title}</h3><p>{current.text}</p></div>
     {index===0&&<div className="flex flex-wrap gap-2">{["Matemática · Porcentagem","Revisar conceito"].map((label,i)=>
       <button className="ghost-button" key={label} onClick={()=>select(i?3:1)}>{label}</button>)}</div>}
     {index===1&&<strong>20% de 150 = 0,20 × 150 = 30</strong>}
     {index===2&&<div className="flex gap-2">{["Certo","Errado"].map(v=>
       <button key={v} className="ghost-button" aria-pressed={answer===v} onClick={()=>setAnswer(v)}>{v}</button>)}</div>}
     {index===2&&answer&&<p role="status">{answer==="Certo"?"Você acertou.":"Confira o cálculo."} O desconto é de R$ 30,00. Subtraindo esse valor de R$ 150,00, restam R$ 120,00.</p>}
     {index===3&&<details><summary>Revelar resposta</summary>O desconto é a parte retirada. O preço final é o que resta do preço original.</details>}
     {index===4&&<p>Próximo passo sugerido · resolver outro problema em um dia diferente.</p>}
     <button className="action-button self-start" onClick={()=>select((index+1)%steps.length)}>{index===4?"Voltar ao início":"Explorar "+steps[index+1].name.toLowerCase()} <ArrowRight size={16}/></button>
   </div>
 </section>;
}
