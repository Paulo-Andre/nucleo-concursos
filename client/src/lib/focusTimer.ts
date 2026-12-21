export function focusTimeLabel(seconds: number) {
  const safeSeconds = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const minutes = Math.floor(safeSeconds / 60);
  const rest = safeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}
export function focusRemainingSeconds(deadline: number, now = Date.now()) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

import {brazilStudyDayKey} from "@shared/brazilStudyDay";

export type Focus={minutes:number;paused?:boolean;remaining:number;deadline:number|null;history:{minutes:number;at:number}[]};
const duration=(n:number)=>[15,25,40,60].includes(n);
export function readFocus(raw:string|null,now=Date.now()):Focus{
  const empty={minutes:25,remaining:1500,deadline:null,history:[]};
  try{
    const data=JSON.parse(raw??"null");
    if(!data||!duration(data.minutes)||!Number.isInteger(data.remaining)||
      data.remaining<0||data.remaining>data.minutes*60||!Array.isArray(data.history))return empty;
    const history=data.history.filter((item:Focus["history"][number])=>item&&duration(item.minutes)&&
      Number.isSafeInteger(item.at)&&item.at<=now&&item.at>=now-30*86400000).slice(-100);
    const {deadline,minutes}=data;
    if(deadline===null)return {minutes,history,remaining:data.remaining,deadline,paused:data.paused===true};
    if(!Number.isSafeInteger(deadline)||deadline>now+minutes*60000||deadline<now-30*86400000)return {...empty,history};
    if(deadline>now)return {minutes,history,remaining:focusRemainingSeconds(deadline,now),deadline};
    return {minutes,history:[...history,{minutes,at:deadline}].slice(-100),remaining:0,deadline:null};
  }catch{return empty;}
}

export function focusSummary(data:Focus,today=brazilStudyDayKey()){
  return data.history.reduce((minutes,item)=>minutes+(brazilStudyDayKey(new Date(item.at))===today?item.minutes:0),0);
}
export function loadFocus(scope:string){
  try{return readFocus(localStorage.getItem(scope+":focus-v2"));}catch{return readFocus(null);}
}
