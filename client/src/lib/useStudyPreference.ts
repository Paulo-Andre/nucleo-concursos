import { useState } from "react";
import { toast } from "sonner";
import { trpc } from "./trpc";

type Field = "goal" | "exam" | "minutes" | "dailyMinutes" | "favorites" | "weekdays" | "week";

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
    onError:()=>toast.error("Não foi possível sincronizar a alteração. Tente novamente com a conexão ativa."),
  });
  return [draft??query.data?.[field]??local,(value:string)=>{
    setLocal(value);
    setDraft(value);
    try{localStorage.setItem(key,value);}catch{ /* A conta pode salvar sem o armazenamento local. */ }
    save.mutate({courseId,field,value});
  },{loading:query.isLoading,saving:save.isPending,failed:query.isError||save.isError}] as const;
}
