import {it,expect} from "vitest";
import {prepareQueue,readReceipts,readConfirmedLines,remainingLines} from "./importQueue";

it("retoma lotes esparsos sem repetir confirmações ou aceitar índices inválidos",()=>{
  expect(remainingLines([2,4,6,8],readConfirmedLines("[2,6,6]"))).toEqual([4,8]);
  for(const raw of ["{","[1]","[2.5]","[1048577]","null"])expect(readConfirmedLines(raw)).toEqual([]);
});

it("retoma somente arquivos confirmados do mesmo conteúdo, e admite uma correção",async()=>{
  const a=new File(["titulo;disciplina_ids\nTeste;1"],"a.csv");
  const b=new File(["titulo;disciplina_ids\nOutro;1"],"b.csv");
  const [first]=await prepareQueue([a,b],[]);
  const receipts=readReceipts(JSON.stringify([first.id]));
  expect((await prepareQueue([a,b],receipts)).map(item=>item.done)).toEqual([true,false]);
  const changed=new File(["corrigido"],"a.csv");
  expect((await prepareQueue([changed],receipts))[0].done).toBe(false);
  expect(readReceipts("{}")).toEqual([]);
});
it("recusa repetição, arquivos vazios, inválidos e fila excessiva",async()=>{
  const item=new File(["a"],"teste.csv");
  for(const files of [[item,item],[new File([],"a.csv")],[new File(["a"],"a.exe")],Array(11).fill(item)])
    await expect(prepareQueue(files,[])).rejects.toThrow();
});
