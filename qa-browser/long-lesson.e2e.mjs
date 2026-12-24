import {expect,test} from "@playwright/test";

test("aula extensa com tabela, sumário e notas após filtro vazio",async({page},info)=>{
  test.setTimeout(65000);
  const note="Identificar os argumentos do autor. "+Date.now();
  const button=name=>page.getByRole("button",{name,exact:true});
  // Somente a resposta recebida pelo navegador muda. A biblioteca do servidor é preservada.
  const source=Array.from({length:32},(_,i)=>[
    "## Capítulo "+(i+1),
    "Uma questão de compreensão pede que o leitor identifique a tese, reconheça os argumentos e separe conclusões de exemplos.",
    "> Exemplo de leitura orientada para comparar as proposições.",
    "| Enunciado | Argumento | Síntese | Referência |\n|---|---|---|---|\n| Observe a tese | Identifique o autor | Compare as alternativas | Texto-base |",
  ].join("\n\n")).join("\n\n");
  let failSave=true;
  let release;
  const retry=new Promise(resolve=>{release=resolve;});
  await page.route("**/api/trpc/**",async route=>{
    const url=decodeURIComponent(route.request().url());
    if(failSave&&url.includes("study.saveNote")){
      failSave=false;
      await retry;
      return route.fulfill({status:503,json:[{error:{json:{
        message:"Gravação indisponível no teste.",code:-32603,data:{code:"INTERNAL_SERVER_ERROR",httpStatus:503,path:"study.saveNote"}
      }}}]});
    }
    if(!url.includes("study.contentProgress.get"))return route.continue();
    const response=await route.fetch();
    const data=await response.json();
    for(const item of Array.isArray(data)?data:[data]){
      // O SuperJSON pode restaurar o vínculo entre continueItem e contents.
      const progress=item.result?.data?.json;
      for(const lesson of [...(progress?.contents??[]),progress?.continueItem]){
        if(lesson?.title?.startsWith("LP-01"))lesson.body=source;
      }
    }
    await route.fulfill({status:response.status(),contentType:"application/json",body:JSON.stringify(data)});
  });
  await page.goto("/");
  await page.getByRole("button",{name:/entrar|acessar/i}).first().click();
  await page.getByRole("textbox",{name:/Usuário ou e-mail/i}).fill("paulo");
  await page.locator('input[type="password"]').fill(process.env.ROOT_INITIAL_PASSWORD);
  // A troca de sessão recarrega a página. Só o documento final deve consultar a conta.
  const accountReads=[];
  const record=request=>{
    if(new URL(request.url()).pathname.split("/").pop().split(",").includes("auth.me"))accountReads.push(request.method());
  };
  page.on("request",record);
  await Promise.all([page.waitForEvent("domcontentloaded"),button("Entrar na plataforma").click()]);
  await expect(page.locator("#area-de-estudos")).toBeVisible({timeout:15000});
  page.off("request",record);
  expect(accountReads).toEqual(["GET"]);
  if(info.project.name.includes("mobile"))await button("Abrir navegação").click();
  await button("Biblioteca").click();
  await page.getByLabel("Pesquisar conteúdo").fill("inexistente-aula-qa-126");
  await expect(page.getByText("Nenhuma aula encontrada")).toBeVisible();
  await button("Mostrar todas as aulas").click();
  await page.getByLabel("Pesquisar conteúdo").fill("LP-01");
  await page.getByRole("button",{name:/Abrir aula LP-01/}).first().click();
  await expect(page.locator(".lesson-article table")).toHaveCount(32,{timeout:15000});
  await expect(page.locator(".reader-scroll")).toBeVisible();
  expect(await page.locator(".reader-scroll").evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(2);
  await page.screenshot({path:info.outputPath("aula-extensa.png")});
  await button("Sumário").click();
  await button("Capítulo 22").click();
  await expect(page.getByRole("heading",{name:"Capítulo 22",exact:true})).toBeInViewport();
  await button("Anotações").click();
  await page.getByLabel("Seu resumo desta aula").fill(note);
  await button("Salvar anotação").click();
  await expect(button("Salvando...")).toBeDisabled();
  release();
  await expect(page.locator("dialog [role=alert]")).toContainText("Gravação indisponível");
  await expect(page.getByLabel("Seu resumo desta aula")).toHaveValue(note);
  const saved=page.waitForResponse(r=>r.url().includes("study.saveNote")&&r.request().method()==="POST");
  await button("Salvar anotação").click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByText(/caracteres · Salvo/)).toBeVisible({timeout:15000});
  const before=await page.locator(".reader-scroll").evaluate(el=>el.scrollTop);
  await button("Fechar aula").click();
  await page.getByLabel("Pesquisar conteúdo").fill("LP-01");
  await page.getByRole("button",{name:/Abrir aula LP-01/}).first().click();
  await expect(page.locator(".lesson-article table")).toHaveCount(32,{timeout:15000});
  await expect(page.getByRole("heading",{name:"Capítulo 22",exact:true})).toBeInViewport({timeout:15000});
  await expect.poll(()=>page.locator(".reader-scroll").evaluate((el,y)=>Math.abs(el.scrollTop-y),before)).toBeLessThan(40);
  await button("Anotações").click();
  await expect(page.getByLabel("Seu resumo desta aula")).toHaveValue(note);
});
