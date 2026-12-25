import { useState } from "react";
import { toast } from "sonner";
import { trpc } from "./trpc";

type Field = "readerStyle" | "goal" | "exam" | "minutes" | "dailyMinutes" | "favorites" | "weekdays" | "week" | "links" | "scores" | "focusState";

// A chave local continua disponível inclusive para contas que já usavam o painel.
export function useStudyPreference(scope:string,courseId:string,field:Field,fallback=""){
  const key=scope+":"+field;
  const [local,setLocal]=useState(()=>{
    try{return localStorage.getItem(key)??fallback;}catch{return fallback;}
  });
  const input={courseId};
  const cache=trpc.useUtils();
  const query=trpc.study.preferences.list.useQuery(input,{staleTime:30000,retry:1});
  const [draft,setDraft]=useState<string>();
  const save=trpc.study.preferences.set.useMutation({
    scope:{id:key},
    retry:1,
    onSuccess:result=>{
      cache.study.preferences.list.setData(input,prev=>({...prev,[field]:result.value}));
      setDraft(current=>current===result.value?undefined:current);
    },
    onError:error=>{
      if(error.data?.code==="CONFLICT"){
        setDraft(undefined);
        void cache.study.preferences.list.invalidate(input);
        toast.error("Outra sessão alterou estes dados. Confira a versão da conta e reaplique seu ajuste.");
      }else toast.error("Não foi possível sincronizar a alteração. Tente novamente com a conexão ativa.");
    },
  });
  return [draft??query.data?.[field]??local,(value:string)=>{
    setLocal(value);
    setDraft(value);
    try{localStorage.setItem(key,value);}catch{ /* A conta pode salvar sem o armazenamento local. */ }
    const guarded=field==="week"||field==="weekdays"||field==="links"||field==="scores"||field==="focusState";
    save.mutate({courseId,field,value,expected:guarded?query.data?.[field]??null:undefined});
  },{loading:query.isLoading,saving:save.isPending,failed:query.isError||save.isError}] as const;
}
