import {expect,it} from "vitest";
import {eq} from "drizzle-orm";
import {simulationRecords} from "../drizzle/schema";
import {getDb,getStudyState,getUserByUsername,listSimulationPage} from "./db";

it.skipIf(!process.env.DATABASE_URL?.endsWith("/nucleo_qa"))("pagina empates sem perder totais e separa titulares",async()=>{
  const db=(await getDb())!;
  const user=(await getUserByUsername("paulo"))!;
  const before=await getStudyState(user.id);
  const ids=Array.from({length:25},()=>crypto.randomUUID());
  const completedAt=new Date();
  try{
    await db.insert(simulationRecords).values(ids.map(id=>({
      id,userId:user.id,completedAt,total:1,correct:1,errors:0,elapsedSeconds:60,
      byDisciplineJson:"{}",byBlockJson:"{}",
    })));
    const state=await getStudyState(user.id);
    expect(state.simulations).toHaveLength(12);
    expect(state.simulationCount).toBe(before.simulationCount+25);
    expect(state.simulationSeconds).toBe(before.simulationSeconds+1500);
    expect(state.weeklySimulationCorrect).toBe(before.weeklySimulationCorrect+25);
    const all=[...state.simulations].reverse();
    while(all.length<state.simulationCount){
      const page=await listSimulationPage(user.id,all.at(-1)!);
      expect(page.length).toBeGreaterThan(0);
      all.push(...page);
    }
    expect(new Set(all.map(item=>item.id)).size).toBe(state.simulationCount);
    expect(all.filter(item=>ids.includes(item.id))).toHaveLength(25);
    expect(await listSimulationPage(-1,all[0])).toEqual([]);
  }finally{
    for(const id of ids)await db.delete(simulationRecords).where(eq(simulationRecords.id,id));
  }
});
