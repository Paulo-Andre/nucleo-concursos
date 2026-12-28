// Sem URL parametrizável. Executado apenas no contêiner de ensaio sem rede externa.
import {createConnection} from "mysql2/promise";
import {drizzle} from "drizzle-orm/mysql2";
import {migrate} from "drizzle-orm/mysql2/migrator";
import {readMigrationFiles} from "drizzle-orm/migrator";
import {readFileSync,writeFileSync,cpSync} from "node:fs";
import {createHash} from "node:crypto";

const requireCheck=(ok,reason)=>{if(!ok)throw new Error(reason)};
const connect=database=>createConnection({host:"127.0.0.1",user:"root",database,dateStrings:true,bigNumberStrings:true,supportBigNumbers:true});
const restored=await connect("restore_qa"), reference=await connect("reference_qa");
async function schema(db){
  const [tables]=await db.query("SHOW TABLES");
  const result={};
  for(const name of tables.map(row=>Object.values(row)[0]).sort()){
    requireCheck(/^\w+$/.test(name),"Nome de tabela inesperado");
    const [[row]]=await db.query("SHOW CREATE TABLE ??",[name]);
    // Índices e colunas podem estar em outra ordem física. Manter os tipos e atributos.
    result[name]=row["Create Table"].replace(/ AUTO_INCREMENT=\d+/g,"").split("\n")
      .map(line=>line.replace(/,$/,"")).sort();
  }
  return JSON.stringify(result);
}
async function fingerprint(db,columns){
  const ledger="__drizzle_migrations";
  const digest=createHash("sha256");
  let rows=0, tables=0;
  for(const [table,names] of columns){
    if(table===ledger)continue;
    const [values]=await db.query("SELECT ?? FROM ??",[names,table]);
    const checks=values.map(v=>createHash("sha256").update(JSON.stringify(v)).digest("hex")).sort();
    digest.update(JSON.stringify([table,checks]));
    tables++;
    rows+=checks.length;
  }
  return {tables,rows,hash:digest.digest("hex")};
}
async function ledger(db){
  const [rows]=await db.query("SELECT created_at,hash FROM __drizzle_migrations ORDER BY id");
  return rows.map(r=>[String(r.created_at),r.hash]);
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
async function rehearse(){
  const all={migrationsFolder:"/manifest"};
  const migrations=readMigrationFiles(all);
  const expected=migrations.map(m=>[String(m.folderMillis),m.hash]);
  const current=await ledger(restored);
  requireCheck(expected.length===33&&[15,31,32,33].includes(current.length)&&same(current,expected.slice(0,current.length)),"Histórico de origem desconhecido");
  cpSync("/manifest","/tmp/baseline",{recursive:true});
  const journal="/tmp/baseline/meta/_journal.json";
  const data=JSON.parse(readFileSync(journal,"utf8"));
  requireCheck(data.entries[31].tag==="0031_platform_favicon","Versão de destino inesperada");
  requireCheck(data.entries[32].tag==="0032_individual_course_commerce","Migração comercial inesperada");
  const referenceCount=current.length>=32?current.length:31;
  data.entries=data.entries.slice(0,referenceCount);
  writeFileSync(journal,JSON.stringify(data));
  const baseline={migrationsFolder:"/tmp/baseline"};
  const complete=current.length===33;
  await migrate(drizzle(reference),complete?all:baseline);
  requireCheck(same(await ledger(reference),complete?expected:expected.slice(0,referenceCount)),"Referência inválida");
  requireCheck(await schema(restored)===await schema(reference),"DDL divergente antes da reconciliação");
  for(const query of [
    "SELECT userId FROM authSessions GROUP BY userId HAVING COUNT(*)>1",
    "SELECT userId,courseId,disciplineId FROM studyRoadmapItems WHERE disciplineId IS NOT NULL GROUP BY 1,2,3 HAVING COUNT(*)>1",
    "SELECT r.id FROM studyRoadmapItems r JOIN disciplineContents d ON d.contentId=r.contentId WHERE r.disciplineId IS NULL"
  ])requireCheck((await restored.query(query))[0].length===0,"Invariante de dados divergente");
  const [fields]=await restored.query("SELECT TABLE_NAME,COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() ORDER BY TABLE_NAME,ORDINAL_POSITION");
  const columns=new Map();
  for(const f of fields)columns.set(f.TABLE_NAME,[...(columns.get(f.TABLE_NAME)??[]),f.COLUMN_NAME]);
  const original=await fingerprint(restored,columns);
  requireCheck(original.tables===38,"Número de tabelas inesperado");
  if(complete){
    requireCheck(same(await fingerprint(restored,columns),original),"Conteúdo alterado durante a verificação");
    console.log("Histórico completo (33 migrações), sem reaplicação. Tabelas:",original.tables,"Registros:",original.rows);
    return;
  }
  console.log("Equivalência lógica do prefixo",current.length,"confirmada antes da 0032.");
  for(const rollback of current.length===15?[true,false]:[]){
    await restored.beginTransaction();
    try{
      requireCheck(same(await ledger(restored),current),"Histórico alterado");
      await restored.query("INSERT INTO __drizzle_migrations (created_at, hash) VALUES ?",[expected.slice(15,31)]);
      requireCheck(same(await ledger(restored),expected.slice(0,31)),"Falha de validação antes do commit");
      if(rollback)await restored.rollback();else await restored.commit();
    }catch(e){await restored.rollback();throw e;}
    requireCheck(same(await ledger(restored),rollback?current:expected.slice(0,31)),"Erro de transação");
    requireCheck(same(await fingerprint(restored,columns),original),"Conteúdo alterado");
    console.log(rollback?"Rollback conferido em 15 registros.":"16 metadados recuperados na cópia.");
  }
  await migrate(drizzle(reference),all);
  await migrate(drizzle(restored),all);
  requireCheck(await schema(restored)===await schema(reference),"DDL divergente após 0032");
  requireCheck(same(await ledger(restored),expected),"Histórico final divergente");
  const [[{n}]]=await restored.query("SELECT COUNT(*) n FROM platformGeneralSettings WHERE faviconUrl IS NOT NULL");
  requireCheck(Number(n)===0,"Valor inesperado na nova coluna");
  const [[defaults]]=await restored.query("SELECT COUNT(*) n FROM courses WHERE priceCents<>0 OR promotionalPriceCents IS NOT NULL OR accessDurationDays IS NOT NULL OR isStorePublished<>0 OR salesEnabled<>0");
  requireCheck(Number(defaults.n)===0,"Valores comerciais não iniciaram em estado bloqueado e neutro");
  requireCheck(same(await fingerprint(restored,columns),original),"Conteúdo alterado pela migração");
  console.log("Migrações pendentes aplicadas em isolamento.",original.tables,"tabelas e",original.rows,"registros de aplicação preservados.");
}
try{await rehearse()}catch(error){
  console.error(error.sqlMessage||error.sql?"Erro SQL no ensaio "+(error.code??""):error.message);
  process.exitCode=1;
}finally{await restored.end();await reference.end()}
