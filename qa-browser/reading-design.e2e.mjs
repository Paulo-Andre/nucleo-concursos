import {expect,test} from "@playwright/test";
test("leitor, destaques, navegação e retomada",async({page},info)=>{
  test.setTimeout(60000);
  const button=name=>page.getByRole("button",{name,exact:true});
  const open=async()=>{
    if(info.project.name.endsWith("-mobile"))await button("Abrir navegação").click();
    await button("Biblioteca").click();
    await page.getByLabel("Pesquisar conteúdo").fill("LP-01");
  await page.getByRole("button",{name:/Abrir aula LP-01/}).first().click();
    await expect(button("Fechar aula")).toBeVisible();
  };
  await page.goto("/");
  await page.getByRole("button",{name:/entrar|acessar/i}).first().click();
  await page.getByRole("textbox",{name:/Usuário ou e-mail/i}).fill("paulo");
  await page.locator('input[type="password"]').fill(process.env.ROOT_INITIAL_PASSWORD);
  await button("Entrar na plataforma").click();
  await expect(page.locator("#area-de-estudos")).toBeVisible({timeout:15000});
  await open();
  await button("Leitura").click();
  await page.getByLabel("Tamanho da fonte").selectOption("24");
  await button("Papel confortável").click();
  await button("Fechar ferramenta").click();
  await page.locator(".lesson-article").evaluate(el=>{
    const node=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    while(node.nextNode())if(node.currentNode.length>10){
      const r=new Range();r.setStart(node.currentNode,0);r.setEnd(node.currentNode,10);
      const s=window.getSelection();s.removeAllRanges();s.addRange(r);return;
    }
  });
  await button("Destacar seleção").click();
  await expect(page.getByRole("status").filter({hasText:"Trecho guardado"})).toBeVisible();
  await button("Dispensar aviso").click();
  const scroll=page.locator(".reader-scroll");
  await scroll.evaluate(el=>el.scrollTop=el.scrollHeight);
  await expect(page.locator("dialog progress")).toHaveJSProperty("value",1);
  await button("Marcadores").click();
  await page.getByRole("button",{name:/Marcar posição/}).click();
  await page.keyboard.press("Escape");
  await button("Fechar aula").click();
  await page.getByLabel("Pesquisar conteúdo").fill("LP-01");
  await page.getByRole("button",{name:/Abrir aula LP-01/}).first().click();
  await expect(page.locator("dialog progress")).toHaveJSProperty("value",1);
  await button("Marcadores").click();
  await expect(button("Remover destaque 1")).toBeVisible();
  await expect(button("Remover posição 1")).toBeVisible();
  await button("Fechar ferramenta").click();
  await button("Próxima aula").click();
  await expect(page.locator("#reader-title")).toContainText("LP-02");
  await button("Aula anterior").click();
  await button("Modo de concentração").click();
  await expect(button("Leitura")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(button("Leitura")).toBeVisible();
  await button("Fechar aula").click();
  await expect(page.locator(".nc-reader")).toHaveCount(0);
});
