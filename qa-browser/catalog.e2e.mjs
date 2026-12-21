import {expect,test} from "@playwright/test";

test("o catálogo público abre o cadastro com o plano selecionado sem iniciar cobrança",async({page})=>{
  const writes=[];
  page.on("request",request=>{
    if(request.method()==="POST"&&request.url().includes("/api/trpc/"))writes.push(new URL(request.url()).pathname);
  });
  await page.goto("/cursos");
  const choose=page.locator("article button.action-button").first();
  await expect(choose).toBeVisible({timeout:10000});
  await choose.click();
  await expect(page.getByLabel("Nome completo")).toBeVisible();
  expect(await page.evaluate(()=>sessionStorage.getItem("nucleo-purchase-plan"))).toBeTruthy();
  expect(writes).toEqual([]);
});
