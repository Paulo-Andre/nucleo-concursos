import {readFileSync} from "node:fs";
import {createPublicKey} from "node:crypto";

/** Chave pública distribuída fora da conexão, opcional para ambientes que já utilizam TLS. */
export function mysqlUrl(url:string,file=process.env.MYSQL_SERVER_PUBLIC_KEY_FILE){
  if(!file)return url;
  // Arquivos public_key.pem gerados pelo MySQL 8.4 podem terminar com NUL.
  const pem=readFileSync(file,"utf8").replace(/\x00$/,"").trim();
  if(!/^-----BEGIN PUBLIC KEY-----[\r\na-zA-Z0-9+/=]+-----END PUBLIC KEY-----$/.test(pem)||
    createPublicKey(pem).asymmetricKeyType!=="rsa")throw Error("Chave pública do servidor MySQL inválida.");
  const parsed=new URL(url);
  parsed.searchParams.set("serverPublicKey",pem);
  return parsed.toString();
}
