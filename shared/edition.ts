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
