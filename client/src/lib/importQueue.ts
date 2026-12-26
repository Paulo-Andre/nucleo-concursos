export type ImportEntry={file:File;id:string;done:boolean};
export function remainingLines(source:number[], confirmed:number[]){
  const completed=new Set(confirmed);
  return source.filter(line=>!completed.has(line));
}
export function readConfirmedLines(raw:string|null):number[]{
  try{
    const rows=JSON.parse(raw??"[]");
    return Array.isArray(rows)&&rows.length<=1000&&rows.every(n=>Number.isInteger(n)&&n>=2&&n<=1048576)
      ? [...new Set<number>(rows)] : [];
  }catch{return [];}
}
export function readReceipts(raw:string|null):string[]{
  try{
    const rows=JSON.parse(raw??"[]");
    return Array.isArray(rows)?rows.filter(id=>typeof id==="string"&&/^[a-f0-9]{64}$/.test(id)).slice(-100):[];
  }catch{return [];}
}
export async function prepareQueue(files:File[],receipts:string[]):Promise<ImportEntry[]>{
  if(files.length>10)throw Error("Escolha até dez arquivos de cada vez.");
  const entries:ImportEntry[]=[];
  for(const file of files){
    if(!file.size||file.size>3*1024*1024)throw Error("Cada arquivo precisa de conteúdo e deve ter no máximo 3 MB.");
    if(!/\.(xlsx|csv)$/i.test(file.name))throw Error("Escolha arquivos .xlsx ou .csv.");
    // Sem contexto seguro ainda é possível fazer a validação normal por arquivo.
    const id=globalThis.crypto?.subtle
      ?Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await file.arrayBuffer())),n=>n.toString(16).padStart(2,"0")).join("")
      :"local-"+file.name+"-"+file.size+"-"+file.lastModified;
    if(entries.some(entry=>entry.id===id))throw Error("Há arquivos repetidos na seleção.");
    entries.push({file,id,done:receipts.includes(id)});
  }
  return entries;
}
