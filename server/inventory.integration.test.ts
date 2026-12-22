import {it,expect} from "vitest";
import {appRouter} from "./routers";
import {getUserByUsername} from "./db";
import type {TrpcContext} from "./_core/context";

it.skipIf(!process.env.DATABASE_URL?.endsWith("/nucleo_qa"))("carrega índices administrativos leves e detalhes somente da página solicitada",async()=>{
  const user=(await getUserByUsername("paulo"))!;
  const root=appRouter.createCaller({user} as TrpcContext).admin;
  const student=appRouter.createCaller({user:{...user,role:"user"}} as TrpcContext).admin;
  await expect(student.questions.inventory({})).rejects.toThrow();
  await expect(student.contents.inventory()).rejects.toThrow();
  const questions=await root.questions.inventory({});
  const lessons=await root.contents.inventory();
  expect(questions.length).toBeGreaterThan(20);
  expect(lessons.length).toBeGreaterThan(0);
  expect(questions[0]).not.toHaveProperty("answer");
  expect(questions[0]).not.toHaveProperty("statement");
  expect(lessons[0]).not.toHaveProperty("body");
  const ids=questions.slice(10,30).map(q=>q.id);
  const page=await root.questions.list({ids});
  expect(page.map(q=>q.id)).toEqual(ids);
  expect(page[0]).toMatchObject({contentIds:questions[10].contentIds});
  expect(page[0]).toHaveProperty("statement");
  const [lesson]=await root.contents.list({ids:[lessons[0].id]});
  expect(lesson).toMatchObject(lessons[0]);
  expect(lesson).toHaveProperty("body");
  await expect(root.questions.list({ids:[...ids,42]})).rejects.toThrow();
  await expect(root.contents.list({ids:[]})).rejects.toThrow();
});
