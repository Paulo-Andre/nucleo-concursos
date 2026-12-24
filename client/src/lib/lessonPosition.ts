export type Mark={start:number;end:number;hash:number};
export type Position={progress:number;peak?:number;marks:Mark[];bookmarks:number[]};
const valid=(n:number)=>Number.isFinite(n)&&n>=0&&n<=1;

export function readingProgress(top:number,height:number,total:number){
  return total<=height?1:Math.max(0,Math.min(1,top/(total-height)));
}

// Registrar as posições e uma impressão do trecho, sem armazenar o texto didático.
export function anchor(text:string,start:number,end:number):Mark|null{
  if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<=start||end>text.length||end-start>3000)return null;
  let hash=2166136261;
  for(let i=start;i<end;i++) hash=Math.imul(hash^text.charCodeAt(i),16777619);
  return {start,end,hash:hash>>>0};
}
export function parsePosition(raw:string|null,text?:string):Position{
  try {
    const v=JSON.parse(raw??"null");
    if(valid(v?.progress))return {
      progress:v.progress,peak:valid(v.peak)?Math.max(v.progress,v.peak):v.progress,
      marks:Array.isArray(v.marks)?v.marks.filter((m:Mark)=>m && Number.isInteger(m.hash) &&
        (text===undefined||anchor(text,m.start,m.end)?.hash===m.hash)).slice(0,100):[],
      bookmarks:Array.isArray(v.bookmarks)?v.bookmarks.filter(valid).slice(0,50):[],
    };
  }catch { /* Registro local incompleto. */ }
  return {progress:0,marks:[],bookmarks:[]};
}
