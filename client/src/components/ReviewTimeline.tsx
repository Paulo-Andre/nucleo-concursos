import type {ReviewEvent} from "@shared/spacedRepetition";

const ratingLabel={again:"Rever",hard:"Difícil",good:"Lembrei",easy:"Muito fácil"};
export function ReviewTimeline({events}:{events?:ReviewEvent[]}){
  if(!events?.length)return null;
  return <details className="nc-timeline basis-full">
    <summary>Histórico de revisão ({events.length})</summary>
    <ol aria-label="Revisões recentes">
      {[...events].reverse().map(({at,rating,intervalDays},index)=>
        <li key={index}>
          <time dateTime={at}>{new Date(at).toLocaleDateString("pt-BR",{timeZone:"America/Sao_Paulo"})}</time>
          <strong>{ratingLabel[rating]}</strong>
          <span>Intervalo de {intervalDays} {intervalDays===1?"dia":"dias"}</span>
        </li>)}
    </ol>
    {events.length===60&&<p>Exibindo as 60 revisões mais recentes.</p>}
  </details>;
}
