import { describe, expect, it } from "vitest";
import { filterPublishedStudyContents, type PublishedStudyContent } from "./publishedStudyContents";

const contents: PublishedStudyContent[] = [
  { id: 5, title: "Interpretação e acentuação", disciplineName: "Português", description: null, cardText: "Língua portuguesa", objective: null, progress: { status: "started" } },
  { id: 6, title: "Atos administrativos", disciplineName: "Direito", description: "Servidores e atos", cardText: null, objective: null, progress: { status: "completed" } },
  { id: 7, title: "Concordância nominal", disciplineName: "Português", description: null, cardText: null, objective: null, progress: null },
];

describe("biblioteca persistida do aluno", () => {
  it("permite filtrar por conteúdo, disciplina, acentos e situação simultaneamente", () => {
    const selected = filterPublishedStudyContents(contents, { search: "acentuacao", discipline: "Português", contentId: "5", status: "in-progress" });
    expect(selected.map(item => item.id)).toEqual([5]);
    expect(filterPublishedStudyContents(contents, { search: "", discipline: "Direito", contentId: "all", status: "completed" }).map(item => item.id)).toEqual([6]);
    expect(filterPublishedStudyContents(contents, { search: "", discipline: "Português", contentId: "all", status: "not-started" }).map(item => item.id)).toEqual([7]);
    expect(filterPublishedStudyContents(contents, { search: "", discipline: "Português", contentId: "6", status: "all" })).toEqual([]);
  });
});

import { lessonHeading, lessonStage, lessonSummary } from "./publishedStudyContents";
it("distingue duas conclusões de quatro aberturas sem declarar os 328 conteúdos estudados",()=>{
  const lessons=Array.from({length:328},(_,i)=>({id:i+1,progress:i<2?{status:"completed"}:i<6?{status:"started"}:null}));
  expect(lessonSummary(lessons)).toMatchObject({total:328,completed:2,opened:4,untouched:322,allDone:false});
  expect(lessonSummary([]).allDone).toBe(false);
  expect(lessonSummary(lessons.slice(0,2)).allDone).toBe(true);
  expect(lessonStage(lessons[3],0.35)).toBe("started");
  expect(lessonStage(lessons[3],1)).toBe("studied");
  expect(lessonStage(lessons[0],0)).toBe("completed");
});
it("separa cabeçalhos repetidos sem apagar assuntos ou referências legais",()=>{
  expect(lessonHeading("PCMG Português - Aula 01 - Parte 02 - AULA 01 - INTERPRETAÇÃO")).toEqual({context:"PCMG Português · Aula 01 · Parte 02",subject:"INTERPRETAÇÃO"});
  expect(lessonHeading("RLM 2.14 · 13 — Problemas de cronologia").subject).toBe("Problemas de cronologia");
  expect(lessonHeading("Art. 5º - Direitos - garantias").subject).toBe("Art. 5º - Direitos - garantias");
  expect(lessonHeading("Módulo 3 — Aula 1 — Aula 2 — Juros").context).toContain("Aula 2");
});
it("combina termos sem acentos entre disciplina e assunto",()=>{
 expect(filterPublishedStudyContents(contents,{search:"portugues nominal",discipline:"all",status:"all",contentId:"all"}).map(i=>i.id)).toEqual([7]);
});

it("compacta repetições numéricas e mantém a referência jurídica",()=>{
 expect(lessonHeading("Aula 01 - Parte 2 - AULA 1: Art. 5º — Da igualdade")).toEqual({context:"Aula 01 · Parte 2",subject:"Art. 5º – Da igualdade"});
 expect(lessonHeading("Aula 03 — Aula 3 — Juros — Juros")).toEqual({context:"Aula 03",subject:"Juros"});
});
it("identifica a parte quando o assunto só repete o número da aula",()=>{
 expect(lessonHeading("PCMG Português - Aula 07 - Parte 02 - AULA 07 - Aula 07"))
   .toEqual({context:"PCMG Português · Aula 07",subject:"Parte 02"});
});
