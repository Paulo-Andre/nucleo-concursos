import { expect, it } from "vitest";
import { compareEditions, parseEdition, linkLessons, reschedule, weeklyPlan } from "./syllabus";

it("requer fonte HTTPS, recusa pesos inválidos e não duplica tópicos", () => {
  expect(()=>parseEdition("","Gramática | Verbos")).toThrow();
  expect(()=>parseEdition("https://example.org","Gramática | Verbos | 0")).toThrow();
  expect(()=>parseEdition("https://example.org","Gramática | Verbos\ngramatica | verbos")).toThrow();
});
it("compara inclusão, remoção e alteração de peso sem confundir acentos",()=>{
  const old = parseEdition("https://example.org/1","Matemática | Frações | 1\nLógica | Negação");
  const next = parseEdition("https://example.org/2","Matematica | Fracoes | 2\nLógica | Conjunção");
  const change = compareEditions(old,next);
  expect(change.added[0].subject).toBe("Conjunção");
  expect(change.removed[0].subject).toBe("Negação");
  expect(change.changed[0].weight).toBe(2);
});
it("prioriza lacunas e distribui os minutos disponíveis até a data da prova",()=>{
  const plan = weeklyPlan([
    {name:"A", weight:1, completed:0, total:5, accuracy:null},
    {name:"B", weight:4, completed:1, total:5, accuracy:0.2},
  ], 45, 3);
  expect(plan).toHaveLength(3);
  expect(plan[0].name).toBe("B");
  expect(plan[0].study + plan[0].review + plan[0].practice).toBe(45);
  expect(weeklyPlan([],45,5)).toEqual([]);
});
it("reserva mais tempo para revisões pendentes e redistribui o saldo",()=>{
  const first={name:"A",weight:1,completed:0,total:2,accuracy:.6};
  const second={...first,name:"B",due:3};
  const plan=weeklyPlan([first,second],60,5);
  expect(plan[0].name).toBe("B");
  expect(plan[0].review).toBeGreaterThan(12);
  expect(plan[1].name).toBe("A");
  for(const row of plan) expect(row.review+row.study+row.practice).toBe(60);
});

it("remarca pendências em dias disponíveis sem ultrapassar a data da prova nem reabrir concluídas",()=>{
  const tasks=[{name:"Direito",done:false},{name:"Lógica",done:true},{name:"Português",done:false}];
  const agenda=reschedule(tasks,"2026-12-21","2026-12-23","135",4);
  expect(agenda.map(row=>row.date)).toEqual(["2026-12-23",null,"2026-12-25"]);
  expect(reschedule(tasks,"2026-12-21","2026-12-23","135",2)[2].date).toBeNull();
  expect(reschedule(tasks,"2026-12-21","2026-12-21","135",7)[2].date).toBe("2026-12-25");
});

it("respeita um vínculo revisado e ignora aulas que deixaram o curso",()=>{
  const lessons=[{id:3,disciplineName:"Direito",title:"Aula 1. Atos"},{id:4,disciplineName:"Direito",title:"Aula 2. Administração"}];
  const topic={discipline:"Direito",subject:"Atos"};
  expect(linkLessons(lessons,topic).map(row=>row.id)).toEqual([3]);
  expect(linkLessons(lessons,topic,4).map(row=>row.id)).toEqual([4]);
  expect(linkLessons(lessons,topic,5).map(row=>row.id)).toEqual([3]);
  expect(linkLessons(lessons,topic,0)).toEqual([]);
});
