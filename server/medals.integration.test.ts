import {it,expect} from "vitest";
import {appRouter} from "./routers";
import {getUserByUsername,getDb} from "./db";
import {competitionMonthlyGoals} from "../drizzle/schema";
import {eq} from "drizzle-orm";
import type {TrpcContext} from "./_core/context";

it.skipIf(!process.env.DATABASE_URL?.endsWith("/nucleo_qa"))("separa medalhas opcionais e reserva a configuração à administração",async()=>{
  const user=(await getUserByUsername("paulo"))!;
  const api=appRouter.createCaller({user} as TrpcContext);
  const learner=appRouter.createCaller({user:{...user,role:"user"}} as TrpcContext);
  const db=(await getDb())!;
  const where=eq(competitionMonthlyGoals.id,3);
  expect(await db.select().from(competitionMonthlyGoals).where(where)).toHaveLength(0);
  const input={slot:3 as const,targetPoints:321,targetCompletedRounds:7,rewardTitle:"Constância",rewardDescription:"Prática distribuída durante o mês.",isActive:true};
  const original=await api.admin.competition.getMonthlyGoal();
  try{
    await expect(learner.admin.competition.saveMonthlyGoal(input)).rejects.toThrow();
    await expect(api.admin.competition.saveMonthlyGoal({...input,slot:4 as 3})).rejects.toThrow();
    await api.admin.competition.saveMonthlyGoal(input);
    expect(await api.admin.competition.getMonthlyGoal()).toEqual(original);
    expect((await api.competition.monthlyGoal({})).medals).toContainEqual(expect.objectContaining({rewardTitle:"Constância",targetPoints:321}));
    await api.admin.competition.saveMonthlyGoal({...input,isActive:false});
    expect((await api.competition.monthlyGoal({})).medals).toHaveLength(0);
  }finally{await db.delete(competitionMonthlyGoals).where(where);}
});
