export {normalize,parseEdition,compareEditions} from "@shared/edition";

type Subject = { name:string; weight:number; completed:number; total:number; accuracy:number|null; due?:number };

export function weeklyPlan(subjects:Subject[], minutes:number, days:number) {
  const queue = subjects.filter(s=>s.total>0).map(s=>({
    ...s, visits:0, priority:s.weight * (1 - s.completed/s.total + 1 - (s.accuracy ?? .5) + .25),
  }));
  if (!queue.length || minutes < 10) return [];
  return Array.from({length:Math.min(days,7)},(_,index)=>{
    const priority=(s:typeof queue[number])=>s.priority/(1+s.visits)+(s.visits===0?Math.min(1,(s.due??0)/3):0);
    queue.sort((a,b)=>priority(b)-priority(a));
    const first=queue[0];
    first.visits++;
    const review = Math.floor(minutes * (first.visits===1 && first.due ? .35 : .2));
    const study = first.completed===first.total ? 0 : Math.floor(minutes * (days<=3 ? .25 : .5));
    return {name:first.name, study, review, practice:minutes-study-review, index};
  });
}

// Mantém a ordem das tarefas fixadas. As já realizadas reservam apenas o dia original.
export function reschedule<T extends {name:string;done:boolean}>(tasks:T[],start:string,today:string,weekdays:string,remaining:number){
  const day=86400000;
  const slots=(from:string,count:number)=>Array.from({length:Math.max(0,Math.min(count,7))},(_,i)=>
    new Date(Date.parse(from)+i*day)).filter(d=>weekdays.includes(String(d.getUTCDay())))
    .map(d=>d.toISOString().slice(0,10));
  const original=slots(start,7);
  const available=slots(today,remaining);
  let next=0;
  return tasks.map((task,index)=>{
    const initial=original[index];
    if(task.done)return {...task,date:null,initial};
    while(initial&&available[next]&&available[next]<initial)next++;
    return {...task,initial,date:available[next++]??null};
  });
}

import {normalize} from "@shared/edition";
export function linkLessons<T extends {id:number;disciplineName:string;title:string}>(
  lessons:T[],topic:{discipline:string;subject:string},choice?:number,
){
  if(choice===0)return [];
  const selected=lessons.find(lesson=>lesson.id===choice);
  if(selected)return [selected];
  const discipline=normalize(topic.discipline),subject=normalize(topic.subject);
  return lessons.filter(lesson=>normalize(lesson.disciplineName)===discipline&&normalize(lesson.title).includes(subject));
}
