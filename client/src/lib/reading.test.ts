import { expect, it } from "vitest";
import { lookupReading, readingKey, togglePage, visit } from "./reading";

it("separa aluno, curso e material sem gravar o endereço do recurso", () => {
  const url = "/manus-storage/content-pdfs/material.pdf";
  const key = readingKey("nucleo:3:abc",url);
  expect(key).not.toContain("material");
  expect(key).not.toBe(readingKey("nucleo:4:abc",url));
  expect(key).not.toBe(readingKey("nucleo:3:def",url));
  expect(key).not.toBe(readingKey("nucleo:3:abc",url+"2"));
});
it("mantém marcadores, zoom e histórico recente sem repetição",()=>{
  let data = lookupReading(null);
  for (let n=1;n<=14;n++) data=visit(data,n,125);
  data=togglePage(visit(data,6,150));
  expect(data.recent).toHaveLength(10);
  expect(data.recent[0]).toBe(6);
  expect(data.recent.lastIndexOf(6)).toBe(0);
  expect(data.marks).toEqual([6]);
  expect(lookupReading(JSON.stringify(data))).toEqual(data);
  expect(togglePage(data).marks).toEqual([]);
});
it("descarta posições inválidas e registros malformados",()=>{
  expect(lookupReading("broken")).toEqual(lookupReading(null));
  expect(lookupReading('{"page":-7,"zoom":80,"recent":[],"marks":[0]}')).toEqual(lookupReading(null));
});

import {pageNote} from "./reading";
it("mantém o índice pessoal de páginas separado dos marcadores e aceita dados legados",()=>{
  const legacy=lookupReading('{"page":10,"zoom":125,"recent":[10],"marks":[2]}');
  const next=pageNote(legacy,"Princípios","Trecho em destaque");
  const other=pageNote(visit(next,3,125),"Introdução","");
  expect(lookupReading(JSON.stringify(other)).notes?.map(n=>n.page)).toEqual([3,10]);
  expect(pageNote(other,"","").notes).toEqual([{page:10,title:"Princípios",quote:"Trecho em destaque"}]);
  expect(other.marks).toEqual([2]);
});
