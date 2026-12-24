import {test,expect} from "@playwright/test";
test("retomada entre navegadores e progresso de revisão",async({browser},info)=>{
  test.setTimeout(90000);
  const mobile=info.project.name.endsWith("-mobile");
  const username="qa-aluno-"+(mobile?"mobile":"desktop");
  for(const phase of ["first","other"]){
    const context=await browser.newContext({viewport:{width:mobile?390:1440,height:900}});
    try{
      const page=await context.newPage();
      const button=name=>page.getByRole("button",{name,exact:true});
      await page.route("**/api/trpc/**",async route=>{
        if(!route.request().url().includes("study.contentProgress.get"))return route.continue();
        const response=await route.fetch();
        const data=await response.json();
        for(const item of Array.isArray(data)?data:[data]){
          const course=item.result?.data?.json;
          for(const lesson of [...(course?.contents??[]),course?.continueItem])
            if(lesson?.title?.startsWith("LP-01")) lesson.body=Array.from({length:55},(_,i)=>"## Unidade "+(i+1)+"\n\nDefinição: Leitura, interpretação e compreensão de textos.").join("\n\n");
        }
        await route.fulfill({response,json:data});
      });
      await page.goto("http://127.0.0.1:3000/");
      await page.getByRole("button",{name:/entrar|acessar/i}).first().click();
      await page.getByRole("textbox",{name:/Usuário ou e-mail/i}).fill(username);
      await page.locator('input[type="password"]').fill(process.env.QA_STUDENT_PASSWORD);
      await button("Entrar na plataforma").click();
      await expect(page.locator("#area-de-estudos")).toBeVisible({timeout:15000});
      if(mobile)await button("Abrir navegação").click();
      await button("Biblioteca").click();
      await page.getByLabel("Pesquisar conteúdo").fill("LP-01");
      await page.getByRole("button",{name:/Abrir aula LP-01/}).first().click();
      const reading=page.locator(".reader-scroll");
      await expect(page.locator(".lesson-article h2")).toHaveCount(55,{timeout:15000});
      if(phase==="first"){
        await reading.evaluate(el=>{el.scrollTop=el.scrollHeight;});
        await button("Marcadores").click();
        const written=page.waitForResponse(r=>r.url().includes("study.reading.save")&&r.ok()&&r.request().postData()?.includes('bookmarks\\":[1'),{timeout:12000});
        await page.getByRole("button",{name:/Marcar posição/}).click();
        await written;
      }else{
        await button("Marcadores").click();
        await expect(page.getByRole("button",{name:/Remover posição/}).first()).toBeVisible({timeout:8000});
        await expect.poll(()=>reading.evaluate(el=>el.scrollTop/(el.scrollHeight-el.clientHeight))).toBeGreaterThan(.7);
        await page.screenshot({path:info.outputPath("leitura.png")});
        await button("Fechar aula").click();
        if(mobile)await button("Abrir navegação").click();
        await button("Revisão inteligente").click();
        await expect(page.getByText("Progresso de leitura")).toBeVisible();
        await expect(page.locator(".nc-stages").getByText("Estudadas").locator("..").locator("dd")).toHaveText("1");
        await expect(page.getByText(/Todos os módulos/)).toHaveCount(0);
        await page.locator(".nc-stages").scrollIntoViewIfNeeded();
        await page.screenshot({path:info.outputPath("revisao.png")});
      }
    }finally{await context.close();}
  }
});
