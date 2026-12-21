import {expect,test} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("prova de domínio por assunto, retomada e devolutiva",async({page},info)=>{
  test.setTimeout(90000);
  const button=name=>page.getByRole("button",{name,exact:true});
  await page.goto("/");
  await page.getByRole("button",{name:/entrar|acessar/i}).first().click();
  await page.getByRole("textbox",{name:/Usuário ou e-mail/i}).fill("paulo");
  await page.locator('input[type="password"]').fill(process.env.ROOT_INITIAL_PASSWORD);
  await button("Entrar na plataforma").click();
  await expect(page.locator("#area-de-estudos")).toBeVisible({timeout:15000});
  if(info.project.name.includes("mobile"))await button("Abrir navegação").click();
  await button("Mapa de domínio").click();
  const topic=page.getByLabel("Assunto da prova");
  await expect(topic).toBeVisible();
  await topic.selectOption({index:1});
  const [,subject]=JSON.parse(await topic.inputValue());
  const status=page.locator(".nc-assessment [role=status]");
  await expect(status).toContainText(subject);
  await expect(status).not.toContainText("0 de 0");
  for(const dark of [false,true]){
    if(dark){
      if(info.project.name.includes("mobile"))await button("Abrir navegação").click();
      await button("Alternar tema").click();
      if(info.project.name.includes("mobile"))await page.keyboard.press("Escape");
      await expect(page.locator("html")).toHaveClass(/dark/);
    }
    await page.evaluate(()=>window.scrollTo(0,0));
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBe(0);
    await page.screenshot({path:info.outputPath(dark?"escuro.png":"dominio.png"),animations:"disabled"});
    const audit=await new AxeBuilder({page})
      .withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze();
    expect(audit.violations.map(v=>v.id)).toEqual([]);
  }
  await page.locator(".nc-assessment").screenshot({path:info.outputPath("dominio-selecao.png")});
  await page.getByRole("button",{name:/Iniciar prova ·/}).click();
  await expect(page.getByRole("heading",{name:"Prova de domínio",exact:true})).toBeVisible();
  const sheet=page.getByRole("navigation",{name:"Folha de respostas"});
  const count=await sheet.getByRole("button").count();
  expect(count).toBeGreaterThan(0);
  expect(count).toBeLessThanOrEqual(5);
  for(let index=0;index<count;index++){
    await expect(page.locator("fieldset legend")).toContainText(subject);
    await page.locator("fieldset button[aria-pressed]").first().click();
    if(!index){
      await page.reload();
      await page.getByRole("button",{name:/Retomar tentativa/}).click();
      await expect(page.getByRole("heading",{name:"Prova de domínio",exact:true})).toBeVisible();
      await expect(page.locator("fieldset button[aria-pressed]").first()).toHaveAttribute("aria-pressed","true");
    }
    if(index<count-1)await button("Próxima").click();
  }
  await button("Finalizar prova").click();
  const feedback=page.getByRole("region",{name:"Recomendação após a prova"});
  await expect(feedback).toContainText(subject,{timeout:15000});
  await expect(feedback).toContainText("outro dia");
});
