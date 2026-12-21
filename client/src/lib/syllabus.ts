export const normalize = (s:string) => s.trim().normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ");
type Item = { key:string; discipline:string; subject:string; weight:number };
type Edition = { source:string; items:Item[] };

export function parseEdition(source:string, text:string): Edition {
  if (!URL.canParse(source) || !text.trim() || text.length > 60000) throw new Error("Informe a fonte e os tópicos do edital.");
  const url = new URL(source);
  if (url.protocol !== "https:" || url.username || url.password) throw new Error("Use uma fonte pública HTTPS sem credenciais.");
  const keys = new Set<string>();
  const items = text.split("\n").map((line,index)=>{
    const [discipline,subject,raw="1",extra] = line.split("|").map(x=>x.trim());
    const weight = Number(raw.replace(",","."));
    const key = normalize([discipline,subject].join("|"));
    if (!discipline || !subject || extra !== undefined || !Number.isFinite(weight) || weight <= 0 || weight > 100 || keys.has(key))
      throw new Error("Confira os campos, peso e possíveis repetições na linha " + (index+1) + ".");
    keys.add(key);
    return {key,discipline,subject,weight};
  });
  return {source:url.href,items};
}

export function compareEditions(previous:Edition, current:Edition) {
  const before = new Map(previous.items.map(t=>[t.key,t.weight]));
  const after = new Set(current.items.map(t=>t.key));
  return {
    added:current.items.filter(t=>!before.has(t.key)),
    removed:previous.items.filter(t=>!after.has(t.key)),
    changed:current.items.filter(t=>before.has(t.key) && before.get(t.key)!==t.weight),
  };
}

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
