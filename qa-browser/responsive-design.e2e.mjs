import { expect,test } from "@playwright/test";

test("larguras do painel, filtros e menu",async({page},info)=>{
  test.skip(info.project.name.includes("mobile"),"A matriz já redimensiona o viewport.");
  test.setTimeout(120000);
  const button=name=>page.getByRole("button",{name,exact:true});
  await page.goto("/");
  await page.getByRole("button",{name:/entrar|acessar/i}).first().click();
  await page.getByRole("textbox",{name:/Usuário ou e-mail/i}).fill("paulo");
  await page.locator('input[type="password"]').fill(process.env.ROOT_INITIAL_PASSWORD);
  await button("Entrar na plataforma").click();
  await expect(page.getByRole("heading",{name:"Seu estudo de hoje"})).toBeVisible({timeout:15000});
  for(const width of [320,360,390,414,768,1024,1280,1440,1920]){
    await page.setViewportSize({width,height:width<768?844:960});
    await page.waitForTimeout(150);
    const small=width<1024;
    await expect(page.locator(".nc-dock")).toBeVisible({visible:small});
    if(small){
      await button("Abrir navegação").click();
      await expect(page.locator("#study-navigation")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.locator("#study-navigation")).toBeHidden();
    }else{
      await button("Recolher menu").click();
      await button("Expandir menu").click();
    }
    for(const [label,selector] of [["Painel",".today-grid"],["Banco de questões","input[aria-label='Pesquisar questões']"]]){
      if(small)await button("Abrir navegação").click();
      await page.locator("#study-navigation").getByRole("button",{name:label,exact:true}).click();
      await expect(page.locator(selector).first()).toBeVisible();
      await page.waitForTimeout(260);
      const outside=await page.locator(".study-view").evaluate(root=>[...root.querySelectorAll("button, input, select, h2, h3, .shell-card")].filter(el=>{
        const r=el.getBoundingClientRect();
        return r.width && (r.left < -1 || r.right > innerWidth+1) && !el.closest("[data-horizontal]");
      }).map(el=>el.outerHTML.slice(0,80)));
      expect.soft(outside,width+" "+label).toEqual([]);
      if(label==="Painel")await page.screenshot({path:info.outputPath("painel-"+width+".png"),animations:"disabled"});
    }
  }
});
