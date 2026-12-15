import {expect,it} from "vitest";
import {readSpreadsheet} from "./spreadsheetReader";

const csv=Buffer.from("Nome da Aula;Texto;disciplinas\nAula 1;Material;LP\n").toString("base64");
it("mapeia cabeçalhos sem perder as relações já identificadas",()=>{
  const result=readSpreadsheet("planilha.csv",csv,{nome_da_aula:"titulo",texto:"corpo"});
  expect(result[0].values).toEqual({titulo:"Aula 1",corpo:"Material",disciplinas:"LP"});
});
it("recusa coluna ausente, destino não reconhecido e colisões",()=>{
  for(const mapping of [{texto:"disciplinas"},{inexistente:"titulo"},{texto:"campo_desconhecido"}]){
    expect(()=>readSpreadsheet("planilha.csv",csv,mapping)).toThrow();
  }
});
