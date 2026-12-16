import {expect,it} from "vitest";
import {listManagedUsers} from "./db";

it.skipIf(!process.env.DATABASE_URL?.endsWith("/nucleo_qa"))("filtra perfis no servidor e respeita a paginação sem repetir contas",async()=>{
 const admins=await listManagedUsers(undefined,{role:"admin",limit:1,offset:0});
 expect(admins).toHaveLength(1);
 expect(admins[0].role).toBe("admin");
 const second=await listManagedUsers(undefined,{role:"admin",limit:1,offset:1});
 expect(second.map(a=>a.id)).not.toContain(admins[0].id);
 expect(await listManagedUsers("ausente-xyz-qwe")).toHaveLength(0);
});
