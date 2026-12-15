import {it, expect} from "vitest";
import { examScore } from "./examScore";
it("calcula pontuação por banca sem alterar o total de acertos",()=>{
  const answers=[{banca:"A",correct:true},{banca:"A",correct:false},{banca:"B",correct:false},{banca:null,correct:true}];
  expect(examScore(answers,{})).toBe(2);
  expect(examScore(answers,{A:{hit:2,miss:0.5},B:{hit:1,miss:1}})).toBe(1.5);
  expect(examScore(answers,{A:{hit:Infinity,miss:-1}})).toBe(2);
});
