import {expect,it} from "vitest";
import {generateKeyPairSync} from "node:crypto";
import {mkdtempSync,writeFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {mysqlUrl} from "./mysqlConfig";

it("preserva os parâmetros da conexão e aceita somente a chave pública configurada",()=>{
  const base="mysql://test:a%2Fb@127.0.0.1:3306/nucleo_qa?timezone=Z";
  expect(mysqlUrl(base,"")).toBe(base);
  const folder=mkdtempSync(join(tmpdir(),"qa-mysql-"));
  const file=join(folder,"public.pem");
  try{
    expect(()=>mysqlUrl(base,file)).toThrow();
    writeFileSync(file,"inválido");
    expect(()=>mysqlUrl(base,file)).toThrow();
    const pair=generateKeyPairSync("rsa",{modulusLength:2048});
    const key=pair.publicKey.export({type:"spki",format:"pem"}).toString();
    writeFileSync(file,key);
    const pinned=new URL(mysqlUrl(base,file));
    // MySQL 8.4 grava um terminador NUL após a quebra de linha do PEM.
    writeFileSync(file,key+"\0");
    expect(mysqlUrl(base,file)).toBe(pinned.toString());
    writeFileSync(file,key+"\0intruso");
    expect(()=>mysqlUrl(base,file)).toThrow();
    expect(pinned.password).toBe("a%2Fb");
    expect(pinned.searchParams.get("timezone")).toBe("Z");
    expect(pinned.searchParams.get("serverPublicKey")?.trim()).toBe(key.trim());
    expect(pinned.searchParams.has("allowPublicKeyRetrieval")).toBe(false);
    writeFileSync(file,pair.privateKey.export({type:"pkcs8",format:"pem"}));
    expect(()=>mysqlUrl(base,file)).toThrow();
  }finally{rmSync(folder,{recursive:true});}
});
