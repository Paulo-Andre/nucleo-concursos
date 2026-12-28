import {listPublicCommercePlans,updateCourseCommerce} from "../server/commerce";
import { hashPassword } from "../server/auth/localAuth";
import { createLocalUser, getUserByUsername, grantCourseEnrollment } from "../server/db";

if (process.env.NODE_ENV !== "test" ||
    new URL(process.env.DATABASE_URL ?? "").hostname !== "127.0.0.1" ||
    new URL(process.env.DATABASE_URL ?? "").pathname !== "/nucleo_qa" ||
    !process.env.QA_STUDENT_PASSWORD) throw new Error("Requer a base local descartável de QA.");
const root = await getUserByUsername("paulo");
if (root?.role !== "admin") throw new Error("Prepare o ambiente de QA primeiro.");
if(!(await listPublicCommercePlans()).length){
  await updateCourseCommerce(root.id,"pf-agente",{
    priceCents:1000,promotionalPriceCents:null,accessDurationDays:30,
    isStorePublished:true,salesEnabled:true,
  });
}
for(const profile of ["mobile","desktop"]) {
  const username = "qa-aluno-" + profile;
  if (await getUserByUsername(username)) continue;
  const student = await createLocalUser({
    name: "Aluno QA", username, email:username+"@example.invalid",
    passwordHash: await hashPassword(process.env.QA_STUDENT_PASSWORD),
  });
  await grantCourseEnrollment(root.id,student.id,"pf-agente",new Date(Date.now()-60000),new Date(Date.now()+86400000));
}
process.exit(0);
