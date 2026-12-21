type PageNote={page:number;title:string;quote:string};
type Reading = {page:number; zoom:number; recent:number[]; marks:number[]; notes?:PageNote[]};
export const zoomLevels = [75,100,125,150,200];

export function readingKey(scope:string,url:string) {
  // Não incluir URLs assinadas nas chaves do armazenamento local.
  let hash=2166136261;
  for(let i=0;i<url.length;i++) hash=Math.imul(hash ^ url.charCodeAt(i),16777619);
  return scope+":resource:"+(hash>>>0).toString(36);
}
function valid(page:number) {
  return Number.isInteger(page) && page>=1 && page<=9999;
}
export function lookupReading(raw:string|null):Reading {
  try {
    const value=JSON.parse(raw??"null");
    if(value && valid(value.page) && zoomLevels.includes(value.zoom) &&
       Array.isArray(value.recent) && value.recent.length<=10 && value.recent.every(valid) &&
       Array.isArray(value.marks) && value.marks.every(valid)) {
      const notes=Array.isArray(value.notes)?value.notes.filter((item:PageNote)=>item&&valid(item.page)&&
        typeof item.title==="string"&&item.title.length<=120&&typeof item.quote==="string"&&item.quote.length<=2000):[];
      return {page:value.page,zoom:value.zoom,recent:value.recent,marks:value.marks,...(notes.length?{notes}:{})};
    }
  } catch { /* Registro local incompleto. */ }
  return {page:1, zoom:100,recent:[],marks:[]};
}
export function visit(data:Reading,page:number,zoom:number):Reading {
  if(!valid(page) || !zoomLevels.includes(zoom)) return data;
  return {...data,page,zoom,recent:[page,...data.recent.filter(p=>p!==page)].slice(0,10)};
}
export function togglePage(data:Reading):Reading {
  const {page,marks}=data;
  return {...data,marks:marks.includes(page) ? marks.filter(n=>n!==page) : [...marks,page].sort((a,b)=>a-b)};
}

export function pageNote(data:Reading,title:string,quote:string):Reading{
  const notes=(data.notes??[]).filter(note=>note.page!==data.page);
  if(title.trim()||quote.trim())notes.push({page:data.page,title:title.trim().slice(0,120),quote:quote.trim().slice(0,2000)});
  return {...data,notes:notes.sort((a,b)=>a.page-b.page)};
}
