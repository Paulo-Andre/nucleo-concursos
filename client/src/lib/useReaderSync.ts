import {useContext,useEffect,useRef} from "react";
import {ReadingIdentity} from "@/components/ReadingScope";
import {trpc} from "./trpc";
import {toast} from "sonner";

function read(key:string){try{return localStorage.getItem(key);}catch{return null;}}
function keep(key:string,value:string){try{localStorage.setItem(key,value);}catch{/* O salvamento local já exibe seu aviso. */}}

// Uma fila por documento. Uma gravação pendente pode terminar depois da saída da aula.
export function useReaderSync(key:string|null,resource:string,restore:(value:string)=>void){
  const identity=useContext(ReadingIdentity);
  const utils=trpc.useUtils();
  const apply=useRef(restore);
  apply.current=restore;
  const queue=useRef<(value:string)=>void>(()=>{});
  const {courseId,owner,contentId}=identity??{};
  useEffect(()=>{
    if(!key||!courseId||!owner||!contentId)return;
    const input={courseId,owner,contentId,resource};
    const base=key+":synced";
    let expected:string|null=null, pending:string|undefined;
    let active=true,ready=false,busy=false;
    let timer:ReturnType<typeof setTimeout>;
    function warn(){
      toast.warning("Leitura salva neste dispositivo. Confira a conexão e reabra a aula para sincronizar.");
    }
    async function flush(){
      if(!ready||busy||pending===undefined)return;
      const value=pending;
      pending=undefined;
      if(value===expected)return;
      busy=true;
      try{
        expected=await utils.client.study.reading.save.mutate({...input,value,expected});
        keep(base,expected);
        if(resource==="text"){
          const peak=JSON.parse(expected).peak;
          utils.study.contentProgress.get.setData({courseId:input.courseId},old=>old?{...old,contents:old.contents.map(item=>
            item.id===contentId?{...item,readingPeak:peak}:item)}:old);
        }
      }catch{
        ready=false;
        warn();
      }finally{
        busy=false;
        if(ready&&pending!==undefined)void flush();
      }
    }
    queue.current=value=>{
      pending=value;
      clearTimeout(timer);
      timer=setTimeout(flush,750);
    };
    void utils.client.study.reading.get.query(input).then(value=>{
      expected=value;
      const local=pending??read(key);
      const synced=read(base);
      const different=local && local!==value && local!==synced;
      if(different && value && value!==synced){
        if(active)toast.warning("Há duas versões desta leitura. A cópia local foi preservada.",{
          duration:15000,action:{label:"Usar da conta",onClick:()=>{
            if(!active)return;
            const previous=read(key);
            if(previous)keep(key+":previous",previous);
            pending=undefined;
            keep(key,value);keep(base,value);apply.current(value);ready=true;
          }},
          cancel:{label:"Usar local",onClick:()=>{
            if(!active)return;
            keep(key+":previous",value);
            pending=read(key)??local;ready=true;void flush();
          }},
        });
        return;
      }
      ready=true;
      if(different){
        pending=local;
        void flush();
      }else if(value && active){
        keep(key,value);keep(base,value);apply.current(value);
      }
    }).catch(warn);
    return ()=>{active=false;clearTimeout(timer);void flush();queue.current=()=>{};};
  },[courseId,owner,contentId,resource,key,utils]);
  return queue;
}
