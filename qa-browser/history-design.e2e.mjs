import {expect,test} from "@playwright/test";

test("compara percentuais e detalha as disciplinas sem ocultar tentativas antigas",async({page},info)=>{
  const button=name=>page.getByRole("button",{name,exact:true});
  await page.route("**/api/trpc/**",async route=>{
    if(!route.request().url().includes("study.state"))return route.continue();
    const response=await route.fetch();
    const data=await response.json();
    for(const item of Array.isArray(data)?data:[data]){
      const state=item.result?.data?.json;
      if(!state?.simulations||!state?.completedModules)continue;
      state.simulations=Array.from({length:13},(_,i)=>({
        id:"qa-"+i,date:new Date(Date.UTC(2026,9,i+1,15)).toISOString(),
        total:20,correct:i,errors:20-i,elapsedSeconds:1800,
        byDiscipline:{"Português":{total:20,correct:i}},byBlock:{}
      }));
    }
    await route.fulfill({response,json:data});
  });
  await page.goto("/");
  await page.getByRole("button",{name:/entrar|acessar/i}).first().click();
  await page.getByRole("textbox",{name:/Usuário ou e-mail/i}).fill("paulo");
  await page.locator('input[type="password"]').fill(process.env.ROOT_INITIAL_PASSWORD);
  await button("Entrar na plataforma").click();
  await expect(page.locator("#area-de-estudos")).toBeVisible({timeout:15000});
  if(info.project.name.includes("mobile"))await button("Abrir navegação").click();
  await page.locator("#study-navigation").getByRole("button",{name:"Histórico"}).click();
  await button("Ver mais tentativas").click({timeout:6000});
  const pick=n=>page.getByRole("checkbox",{name:"Comparar tentativa "+n,exact:true});
  await pick(1).check();
  await pick(13).check();
  await expect(page.getByText(/Aumento de 60 pontos percentuais/)).toBeVisible();
  await expect(pick(2)).toBeDisabled();
  await button("Limpar comparação").click();
  await expect(pick(2)).toBeEnabled();
  await page.locator(".nc-history summary").first().click();
  await expect(page.locator(".nc-history details[open]")).toContainText("Português");
});
