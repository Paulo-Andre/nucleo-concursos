import { expect, it } from "vitest";
import { recoverAvailableAttempt, restoreAttempt, serializeAttempt, type SimulationQuestion } from "./attempt";
const bank = [
  {id:"central-1", questionType:"multipla_escolha", options:["Abacate","Laranja"], answer:"Laranja"},
  {id:"central-2", questionType:"certo_errado", options:[], answer:false},
] as SimulationQuestion[];
const attempt = {questions:bank, answers:{"central-1":"Laranja","central-2":false}, startedAt:Date.now(), index:1, marks:["central-1"], exam:true};
it("retoma a folha sem guardar textos, alternativas ou gabarito na sessão",()=>{
  const raw = serializeAttempt(attempt);
  expect(raw).not.toContain("Laranja");
  expect(restoreAttempt(raw,bank)).toEqual(attempt);
});
it("recusa questões fora do curso, duplicadas, índice inválido e rascunho corrompido",()=>{
  expect(restoreAttempt(serializeAttempt(attempt),bank.slice(0,1))).toBeNull();
  expect(restoreAttempt(serializeAttempt({...attempt,index:2}),bank)).toBeNull();
  expect(restoreAttempt(serializeAttempt({...attempt,questions:[bank[0],bank[0]]}),bank)).toBeNull();
  expect(restoreAttempt("?",bank)).toBeNull();
});
it("recusa retomada após alteração das alternativas ou do enunciado", () => {
  const raw = serializeAttempt(attempt);
  expect(restoreAttempt(raw, [{...bank[0], options: [...bank[0].options].reverse()}, bank[1]])).toBeNull();
  expect(restoreAttempt(raw, [bank[0], {...bank[1], statement:"Outro enunciado"}])).toBeNull();
});
it("retoma a prova de domínio somente se os itens ainda pertencerem ao mesmo assunto",()=>{
  const items=bank.map(q=>({...q,discipline:"Matemática",subject:"Frações"}));
  const raw=serializeAttempt({...attempt,questions:items,mastery:true});
  expect(restoreAttempt(raw,items)?.mastery).toBe(true);
  expect(restoreAttempt(raw,[items[0],{...items[1],subject:"Geometria"}])).toBeNull();
});
it("retoma o tempo ativo por questão e rejeita durações inválidas",()=>{
  const raw=serializeAttempt({...attempt,activeMs:[1300,700]});
  expect(restoreAttempt(raw,bank)?.activeMs).toEqual([1300,700]);
  for(const activeMs of [[-1,0],[1],[0,604800001],["4",1]])
    expect(restoreAttempt(JSON.stringify({...JSON.parse(raw),activeMs}),bank)).toBeNull();
});

it("recupera apenas referências vigentes, mantendo tempo, resposta e marcação corretos",()=>{
  const raw=serializeAttempt({...attempt,activeMs:[4000,9000]});
  expect(recoverAvailableAttempt(raw,[bank[0]])).toMatchObject({
    removed:1,attempt:{questions:[bank[0]],index:0,activeMs:[4000],answers:{"central-1":"Laranja"},marks:["central-1"]},
  });
  expect(recoverAvailableAttempt(raw,bank)).toBeNull();
  expect(recoverAvailableAttempt(raw,[])).toBeNull();
  expect(recoverAvailableAttempt(raw,[{...bank[0],options:["Outro"]}])).toBeNull();
  expect(recoverAvailableAttempt(serializeAttempt({...attempt,mastery:true}),[bank[0]])).toBeNull();
});
it("restaura riscos únicos apenas nas alternativas disponíveis e não respondidas",()=>{
  const raw=serializeAttempt({...attempt,crossed:["central-1:0","central-1:0","central-1:1","central-2:1","central-3:0","central-2:9"]});
  expect(restoreAttempt(raw,bank)?.crossed).toEqual(["central-1:0"]);
});
