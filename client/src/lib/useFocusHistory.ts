import {useEffect} from "react";
import {trpc} from "./trpc";
import {focusSummary, type Focus} from "./focusTimer";

export function useFocusHistory(courseId:string,data:Focus){
  const input={courseId};
  const cache=trpc.useUtils();
  const query=trpc.study.preferences.list.useQuery(input,{staleTime:30000,retry:1});
  const save=trpc.study.preferences.set.useMutation({
    scope:{id:"focus:"+courseId},retry:1,
    onSuccess:result=>cache.study.preferences.list.setData(input,prev=>({...prev,focus:result.value})),
  });
  const remote:Focus["history"]=JSON.parse(query.data?.focus??"[]");
  const merged=new Map([...data.history,...remote].map(item=>[item.at,item]));
  const history=[...merged.values()].sort((a,b)=>a.at-b.at).slice(-100);
  const missing=history.filter(item=>!remote.some(other=>other.at===item.at));
  const value=JSON.stringify(missing);
  useEffect(()=>{
    if(query.isSuccess&&value!=="[]")save.mutate({courseId,field:"focus",value});
  },[courseId,query.isSuccess,value]);
  return {minutes:focusSummary({...data,history}),failed:query.isError||save.isError};
}
