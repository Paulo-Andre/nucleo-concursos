import { describe, expect, it } from "vitest";
import { masterySession, missionProgress, analyzeTopics, examDays, matchQuestions, questionKey, planSession } from "./learning";

const now = Date.parse("2026-12-15T18:00:00Z");
const questions = Array.from({ length: 10 }, (_, i) => ({
  id: "central-" + (i + 1), subject: "Frações", discipline: "Matemática",
  statement: "Calcule", source: "FCC · 2024", difficulty: "Médio", questionType: "certo_errado",
}));
const answers = questions.map(({id}, i) => ({
  questionId: id, correct: true, answeredAt: new Date(now - i * 86400000).toISOString(),
}));

describe("orientação por evidências do curso ativo", () => {
  it("unifica os dois formatos da chave central e mantém IDs legados", () => {
    expect(questionKey("13")).toBe("central-13");
    expect(questionKey("q01")).toBe("q01");
    expect(analyzeTopics(questions, [{ ...answers[0], questionId: "1" }], now)[0].total).toBe(1);
  });
  it("exige questões e dias distintos, ignora tentativas de outro curso e identifica esquecimento", () => {
    expect(analyzeTopics(questions, [], now)[0].level).toBe("Não iniciado");
    expect(analyzeTopics([], answers, now)).toEqual([]);
    expect(analyzeTopics(questions, Array(20).fill(answers[0]), now)[0].level).not.toBe("Domínio consolidado");
    expect(analyzeTopics(questions, answers, now)[0].level).toBe("Domínio consolidado");
    expect(analyzeTopics(questions, answers, now + 20 * 86400000)[0].level).toBe("Necessita revisão");
  });
  it("prioriza erros e respeita o orçamento de tempo", () => {
    const topics = analyzeTopics([...questions, { ...questions[0], id: "central-11", subject: "Razão" }],
      [...answers, { ...answers[0], questionId: "11", correct: false }], now);
    expect(topics[0].subject).toBe("Razão");
    expect(planSession(topics, 25).reduce((sum, step) => sum + step.minutes, 0)).toBe(25);
    expect(planSession([], 25)).toEqual([]);
  });
  it("pesquisa sem acentos, inclusive no texto-base, com filtros cumulativos", () => {
    expect(matchQuestions(questions, { text: "matematica fracoes", difficulty: "Médio" })).toHaveLength(10);
    expect(matchQuestions([{ ...questions[0], passage: "Solução" }], { text: "solucao" })).toHaveLength(1);
    expect(matchQuestions(questions, { text: "fcc", difficulty: "Fácil" })).toEqual([]);
  });
  it("mede missões nos sete dias civis em Brasília sem duplicar respostas", () => {
    const attempts = [answers[0],answers[0],answers[6],answers[7]];
    expect(missionProgress(attempts,"2026-12-15")).toEqual({ activeDays:2, count:1 });
    expect(missionProgress([], "2026-12-15")).toEqual({ activeDays:0, count:0 });
  });
  it("calcula diferença entre dias civis sem deslocamento de fuso", () => {
    expect(examDays("2027-01-01", "2026-12-31")).toBe(1);
    expect(examDays("", "2026-12-31")).toBeNull();
    expect(examDays("2026-02-31", "2026-01-31")).toBeNull();
  });
});

it("treino adaptativo recupera erros, intercala assuntos e ajusta dificuldade",async()=>{
  const {adaptiveSession}=await import("./learning");
  const bank=[{...questions[0],difficulty:"Difícil"},{...questions[1],difficulty:"Fácil"},
    {...questions[2],subject:"Álgebra",difficulty:"Fácil"}, {...questions[3],difficulty:"Fácil"}];
  const aliases=[bank[0],{...bank[0],id:"1"}];
  expect(adaptiveSession(aliases,[],2,now)).toEqual([bank[0]]);
  const first=adaptiveSession(bank,[],4,now);
  expect(first[0].difficulty).toBe("Fácil");
  expect(first[0].subject).not.toBe(first[1].subject);
  const remedial=adaptiveSession(bank,[{...answers[0],correct:false}],2,now);
  expect(remedial[0].id).toBe(bank[0].id);
  expect(new Set(remedial.map(q=>q.id)).size).toBe(2);
});

describe("prova de domínio",()=>{
  const topic=analyzeTopics(questions,[],now)[0];
  it("separa o assunto, considera erros recentes e não repete a mesma questão",()=>{
    const bank=[{...questions[1],id:"outra",subject:"Geometria"},...questions,{...questions[0],id:"1"}];
    const selected=masterySession(bank,topic,[
      {...answers[4],correct:false},answers[0],{...answers[8],correct:false},
      {...answers[8],answeredAt:answers[0].answeredAt,correct:true},
    ]);
    expect(selected.map(q=>q.id)).toEqual(["central-5","central-2","central-3","central-4","central-6"]);
    expect(bank[0].id).toBe("outra");
  });
  it("aceita bancos curtos sem inventar evidência ou consolidar em uma única sessão",()=>{
    const bank=[questions[0],{...questions[0],id:"1"},questions[1]];
    expect(masterySession(bank,topic,answers)).toHaveLength(2);
    expect(masterySession([],topic,answers)).toEqual([]);
    expect(analyzeTopics(questions,answers.map(a=>({...a,answeredAt:answers[0].answeredAt})),now)[0].days).toBe(1);
  });
});
it("explica a falta de evidência antes de classificar o desempenho",()=>{
 expect(analyzeTopics(questions,answers.slice(0,2),now)[0].level).toBe("Dados insuficientes");
 expect(analyzeTopics(questions,answers.slice(0,4),now)[0].level).toBe("Em aprendizagem");
 expect(analyzeTopics(questions,answers.slice(0,6),now)[0].level).toBe("Consolidando");
});

it("considera o instante real da última resposta entre fusos",()=>{
  const history=[
    {...answers[0],answeredAt:"2026-12-15T12:00:00-03:00",correct:false},
    {...answers[0],answeredAt:"2026-12-15T14:00:00Z",correct:true},
  ];
  expect(analyzeTopics(questions,history,now)[0].correct).toBe(0);
});

it("a revisão usa a última resposta disponível na data do diagnóstico", () => {
  const future={...answers[0],answeredAt:new Date(now+86400000).toISOString()};
  const history=[{...answers[0],correct:false,answeredAt:new Date(now-2*86400000).toISOString()},future];
  expect(analyzeTopics(questions,history,now)[0]).toMatchObject({level:"Necessita revisão",correct:0});
  expect(analyzeTopics(questions,[future],now)[0].level).toBe("Não iniciado");
  expect(analyzeTopics(questions,history,now+86400000)[0].correct).toBe(1);
});

it("respeita intervalos de revisão de dois, sete e quatorze dias",()=>{
  for(const [correct,days] of [[5,2],[6,7],[8,14]]){
    const history=answers.map((a,i)=>({...a,correct:i<correct}));
    const due=now+days*86400000;
    expect(analyzeTopics(questions,history,due-1)[0].level).not.toBe("Necessita revisão");
    expect(analyzeTopics(questions,history,due)[0].level).toBe("Necessita revisão");
  }
});
