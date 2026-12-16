import {expect,it} from "vitest";
import {contrast, readable, safeIcon} from "@shared/brand";
import {parsePosition, readingProgress, anchor} from "./lessonPosition";

it("preserva a marca quando legível e corrige texto sem contraste",()=>{
 expect(readable("#ffffff","#123456")).toBe("#123456");
 for(const bg of ["#fffdf7","#222233","#777777","#1963bb"])
   expect(contrast(bg,readable(bg,bg))).toBeGreaterThanOrEqual(4.5);
});
it("restringe a origem do ícone",()=>{
 expect(safeIcon("https://cdn.example.org/icone.png")).toBe(true);
 for(const path of ["javascript:test","data:xx","https://login:senha@host.com/img","http://foo.com/a.png"])expect(safeIcon(path)).toBe(false);
});
it("restaura a posição e descarta destaques após alteração do trecho",()=>{
 expect(readingProgress(120,300,500)).toBe(.6);
 expect(readingProgress(200,500,200)).toBe(1);
 expect(parsePosition("null").progress).toBe(0);
 const mark=anchor("texto longo",0,5);
 expect(mark).not.toBeNull();
 expect(anchor("texto longo",0,0)).toBeNull();
 const stored=JSON.stringify({progress:.7,marks:[mark],bookmarks:[.2,.8]});
 expect(parsePosition(stored,"texto longo").marks).toHaveLength(1);
 expect(parsePosition(stored,"outra frase").marks).toHaveLength(0);
 expect(parsePosition(stored).bookmarks).toEqual([.2,.8]);
 expect(stored).not.toContain("texto");
});
