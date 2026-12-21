import {createCommercePlan,listPublicCommercePlans} from "../server/commerce";
import { hashPassword } from "../server/auth/localAuth";
import { createLocalUser, getUserByUsername, grantCourseEnrollment } from "../server/db";

if (process.env.NODE_ENV !== "test" ||
    new URL(process.env.DATABASE_URL ?? "").hostname !== "127.0.0.1" ||
    new URL(process.env.DATABASE_URL ?? "").pathname !== "/nucleo_qa" ||
    !process.env.QA_STUDENT_PASSWORD) throw new Error("Requer a base local descartável de QA.");
const root = await getUserByUsername("paulo");
if (root?.role !== "admin") throw new Error("Prepare o ambiente de QA primeiro.");
if(!(await listPublicCommercePlans()).length){
  await createCommercePlan(root.id,{
    code:"QA-CATALOGO",title:"Preparação QA",planType:"course_access",priceCents:1000,
    accessDurationDays:30,isActive:true,isHighlighted:false,courseIds:["pf-agente"],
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
