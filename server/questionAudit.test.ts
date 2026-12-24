import {expect,it} from "vitest";
import {inspectQuestions} from "./questionAudit";
it("indica indícios de repetição, gabarito, comentário e vínculo sem alterar o acervo",()=>{
 const item={id:1,statement:"A administração pública deve respeitar todos os princípios da legalidade e da moralidade no serviço público",passage:null,optionsJson:null,answerJson:"false",questionType:"certo_errado",explanation:"Comentário",status:"published"};
 const bank=[item,{...item,id:2},{...item,id:3,statement:item.statement+" federal"},{...item,id:4,passage:"outro texto",answerJson:"null",explanation:""},{...item,id:5,questionType:"multipla_escolha",optionsJson:'["x","y"]',answerJson:'"z"'}];
 const before=JSON.stringify(bank);
 const issues=inspectQuestions(bank,new Map([[1,true],[2,true],[3,true],[4,false],[5,true]]));
 expect(issues.find(i=>i.id===2)?.reasons).toContain("Duplicata de #1");
 expect(issues.find(i=>i.id===3)?.reasons.join()).toMatch(/Semelhante/);
 expect(issues.find(i=>i.id===4)?.reasons).toEqual(["Verificar gabarito","Sem comentário","Vínculo indisponível"]);
 expect(issues.find(i=>i.id===5)?.reasons).toContain("Verificar gabarito");
 expect(JSON.stringify(bank)).toBe(before);
});
