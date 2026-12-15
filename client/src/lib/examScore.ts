export type Rule = { hit:number; miss:number };
export type Rules = Record<string,Rule>;
export const boardName = (name:string|null|undefined) => name?.trim() || "Sem banca informada";

export function ruleFor(rules:Rules,board:string):Rule {
  const value = rules && Object.hasOwn(rules,board) ? rules[board] : null;
  if(value && [value.hit,value.miss].every(n=>Number.isFinite(n) && n>=0 && n<=100)) return value;
  return {hit:1,miss:0};
}

// Somente uma simulação de pesos para estudo. Não afeta nota, XP ou classificação.
export function examScore(items:{banca?:string|null;correct:boolean}[],rules:Rules) {
  const points = items.reduce((sum,item)=>{
    const {hit,miss}=ruleFor(rules,boardName(item.banca));
    return sum+(item.correct?hit:-miss);
  },0);
  return Math.round(points*100)/100;
}
