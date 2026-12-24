import {test,expect} from "@playwright/test";

test("índice pessoal de apostila preserva o texto ao fechar e reabrir",async({page,context,browserName},info)=>{
  test.skip(browserName!=="chromium","A criação do PDF de teste usa a impressão do Chromium.");
  test.setTimeout(60000);
  const fixture=await context.newPage();
  await fixture.setContent("<h1>Introdução</h1><h2 style='break-before:page'>Princípios</h2>");
  const pdf=await fixture.pdf();
  await fixture.close();
  const local=process.env.LOCAL_STORAGE_DIR==="/tmp/nucleo-pdf-qa"&&info.project.use.baseURL==="http://127.0.0.1:3000"&&
    process.env.DATABASE_URL?.endsWith("@127.0.0.1:3306/nucleo_qa");
  let path="/manus-storage/content-pdfs/qa-leitura.pdf";
  if(!local)await page.route("**"+path,route=>route.fulfill({contentType:"application/pdf",body:pdf}));
  await page.route("**/api/trpc/**",async route=>{
    if(!route.request().url().includes("study.contentProgress.get"))return route.continue();
    const response=await route.fetch(),data=await response.json();
    for(const item of Array.isArray(data)?data:[data]){
      const progress=item.result?.data?.json;
      for(const lesson of [...(progress?.contents??[]),progress?.continueItem])
        if(lesson?.title?.startsWith("LP-01"))lesson.materialUrl=path;
    }
    await route.fulfill({response,json:data});
  });
  const button=name=>page.getByRole("button",{name,exact:true});
  await page.goto("/");
  await page.getByRole("button",{name:/entrar|acessar/i}).first().click();
  await page.getByRole("textbox",{name:/Usuário ou e-mail/i}).fill("paulo");
  await page.locator('input[type="password"]').fill(process.env.ROOT_INITIAL_PASSWORD);
  await button("Entrar na plataforma").click();
  await expect(page.locator("#area-de-estudos")).toBeVisible({timeout:15000});
  if(local){
    const uploaded=await page.request.post("/api/trpc/admin.contents.uploadPdf",{
      data:{json:{fileName:"leitura.pdf",mimeType:"application/pdf",base64:pdf.toString("base64")}},
      maxRedirects:0,
    });
    expect(uploaded.status()).toBe(200);
    path=(await uploaded.json()).result.data.json.url;
    expect(path).toMatch(/^\/manus-storage\/content-pdfs\//);
    await page.reload();
    await expect(page.locator("#area-de-estudos")).toBeVisible({timeout:15000});
  }
  if(info.project.name.endsWith("-mobile"))await button("Abrir navegação").click();
  await button("Biblioteca").click();
  await page.getByLabel("Pesquisar conteúdo").fill("LP-01");
  await page.getByRole("button",{name:/Abrir aula LP-01/}).first().click();
  await button("Materiais").click();
  await button("Ler nesta página").click();
  const number=page.getByRole("spinbutton",{name:"Página"});
  const pages=page.getByRole("region",{name:"Páginas da apostila"});
  await expect(pages.getByText("Texto da página 2",{exact:true})).toBeVisible({timeout:12000});
  await pages.evaluate(el=>el.scrollTop=el.scrollHeight);
  await expect(number).toHaveValue("2");
  await pages.getByText("Texto da página 2",{exact:true}).click();
  await expect(pages.getByText("Princípios",{exact:true})).toBeVisible();
  await button("Fechar leitor").click();
  await button("Ler nesta página").click();
  await expect(number).toHaveValue("2");
  await expect(pages.getByText("Texto da página 2",{exact:true})).toBeVisible({timeout:12000});
  await expect.poll(()=>pages.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
  await page.screenshot({path:info.outputPath("pdf-automatico.png")});
  await button("Usar leitor nativo").click();
  await expect(page.locator("iframe[title^='Apostila']")).toHaveAttribute("src",/#page=2/);
  await number.fill("2");
  await button("Ir").click();
  const index=page.getByText(/Índice pessoal e destaques/);
  await index.click();
  await page.getByLabel("Título da página 2").fill("Princípios");
  await page.getByLabel("Trecho ou comentário").fill("Comparar os princípios.");
  await button("Salvar no índice").click();
  await button("Fechar leitor").click();
  await button("Ler nesta página").click();
  await expect(number).toHaveValue("2");
  await index.click();
  await expect(button("Página 2 · Princípios")).toBeVisible();
  await expect(page.getByLabel("Trecho ou comentário")).toHaveValue("Comparar os princípios.");
});
