import { useEffect, useRef, useState } from "react";
import {useStudyPreference} from "@/lib/useStudyPreference";
import { Clock3, Pause, Play, RotateCcw } from "lucide-react";
import {useFocusHistory} from "@/lib/useFocusHistory";
import { focusTimeLabel, loadFocus, readFocus } from "@/lib/focusTimer";

export function StudyFocusTimer({scope,courseId}:{scope:string;courseId:string}) {
  const [data,setData]=useState(()=>loadFocus(scope));
  const [remote,setRemote,remoteStatus]=useStudyPreference(scope,courseId,"focusState","");
  const syncing=remoteStatus.loading||remoteStatus.saving;
  const lastLocal=useRef(0);
  const completionSaved=useRef(false);
  const focus=useFocusHistory(courseId,data);
  useEffect(()=>{
    if(!remote||remoteStatus.loading)return;
    try{
      const saved=JSON.parse(remote);
      if(Number.isSafeInteger(saved.updatedAt)&&saved.updatedAt>lastLocal.current){
        lastLocal.current=saved.updatedAt;
        setData(readFocus(remote));
      }
    }catch{/* A preferência inválida não substitui o cronômetro local. */}
  },[remote,remoteStatus.loading]);
  const update=(next:ReturnType<typeof readFocus>)=>{
    if(next.remaining>0)completionSaved.current=false;
    const updatedAt=Date.now();lastLocal.current=updatedAt;setData(next);
    setRemote(JSON.stringify({...next,updatedAt}));
  };
  const [warning,warn]=useState(false);
  const {minutes,remaining,deadline}=data;
  const running=deadline!==null;
  const complete=remaining===0;
  const started=remaining>0&&(remaining<minutes*60||!!data.paused);
  const key=scope+":focus-v2";
  useEffect(()=>{
    function sync(event:StorageEvent){if(event.key===key)setData(loadFocus(scope));}
    window.addEventListener("storage",sync);
    return ()=>window.removeEventListener("storage",sync);
  },[key,scope]);
  useEffect(()=>{
    if(data.remaining===0&&!data.deadline&&!completionSaved.current){
      completionSaved.current=true;
      const updatedAt=Date.now();lastLocal.current=updatedAt;
      setRemote(JSON.stringify({...data,updatedAt}));
    }
  },[data.remaining,data.deadline,data.history.length]);
  useEffect(()=>{
    try{localStorage.setItem(key,JSON.stringify(data));warn(false);}catch{warn(true);}
    if(data.deadline===null)return;
    const interval=window.setInterval(()=>{
      setData(current=>{
        const next=readFocus(JSON.stringify(current));
        return next;
      });
    },1000);
    return ()=>window.clearInterval(interval);
  },[key,deadline,minutes,data.history.length,running?null:remaining]);
  const start=()=>update({...data,paused:false,remaining:remaining||minutes*60,deadline:Date.now()+(remaining||minutes*60)*1000});
  const pause=()=>update({...readFocus(JSON.stringify(data)),deadline:null,paused:true});
  const reset=(nextMinutes=minutes)=>update({...data,paused:false,minutes:nextMinutes,remaining:nextMinutes*60,deadline:null});

  return <section aria-busy={syncing} aria-label="Modo foco" className="shell-card p-5 sm:p-6">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="eyebrow flex items-center gap-2"><Clock3 className="h-4 w-4" aria-hidden="true"/>TEMPO DE CONCENTRAÇÃO</p>
        <h3 className="font-display mt-2 text-xl font-bold">Modo foco</h3>
        <p className="mt-2 max-w-lg text-sm leading-6 text-[#52666f]">Escolha uma sessão sem distrações, inicie o cronômetro e faça uma pequena pausa ao terminar.</p>
      </div>
      <label className="text-sm font-semibold text-[#254751]">Duração
        <select disabled={syncing} aria-label="Duração do modo foco" value={minutes} onChange={event=>{const value=Number(event.target.value) as 15|25|40|60;reset(value);}} className="filter-control mt-1.5">
          <option value={15}>15 minutos</option><option value={25}>25 minutos</option><option value={40}>40 minutos</option><option value={60}>60 minutos</option>
        </select>
      </label>
    </div>
    <div className="mt-5 flex flex-wrap items-center gap-5">
      <div role="timer" aria-label="Tempo restante do modo foco" className="font-display min-w-32 text-4xl font-bold tabular-nums text-[#0e5a70]">{focusTimeLabel(remaining)}</div>
      <div className="flex flex-wrap gap-2">
        {running ? <button disabled={syncing} type="button" onClick={pause} className="action-button inline-flex min-h-11 items-center gap-2"><Pause className="h-4 w-4" aria-hidden="true"/>Pausar</button>
          : <button disabled={syncing} type="button" onClick={start} className="action-button inline-flex min-h-11 items-center gap-2"><Play className="h-4 w-4" aria-hidden="true"/>{started ? "Continuar" : "Iniciar foco"}</button>}
        <button disabled={syncing} type="button" onClick={()=>reset()} className="ghost-button inline-flex min-h-11 items-center gap-2"><RotateCcw className="h-4 w-4" aria-hidden="true"/>Reiniciar</button>
      </div>
    </div>
    <p className="mt-3 text-sm">Hoje · {focus.minutes} min em sessões completas. O cronômetro e as sessões concluídas sincronizam com sua conta. A contagem continua ao navegar entre aulas. Pause ao sair para um intervalo.</p>
    {remoteStatus.saving&&<p role="status">Salvando cronômetro na conta…</p>}
    {(focus.failed||remoteStatus.failed)&&<p role="alert">Não foi possível sincronizar o tempo de foco.</p>}
    {warning&&<p role="alert">O navegador não permitiu salvar o cronômetro.</p>}
    {complete && <p role="status" className="mt-4 rounded-lg bg-[#e2f2eb] p-3 text-sm font-semibold text-[#17644e]">Sessão concluída! Faça uma pausa breve e depois continue seu roteiro.</p>}
  </section>;
}
