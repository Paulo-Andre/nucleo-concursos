import {z} from "zod";

const points=z.number().min(0).max(100);
export const scoreVersions=z.array(z.object({
  source:z.string().max(500).refine(value=>{
    if(!value)return true;
    try{
      const url=new URL(value);
      return url.protocol==="https:"&&!url.username&&!url.password;
    }catch{return false;}
  }),
  date:z.string().datetime(),
  rules:z.record(z.string().min(1).max(200),z.object({hit:points,miss:points}).strict()),
}).strict()).max(10);

export function readScoreVersions(raw:string){
  try{return scoreVersions.parse(JSON.parse(raw));}catch{return [];}
}
