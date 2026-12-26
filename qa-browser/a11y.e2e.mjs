import {expect,test} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("indicadores e acessibilidade",async ({page,request},info)=>{
  for(const [name,status] of [["health","ok"],["ready","ready"]]){
    const r=await request.get("/api/"+name);
    expect(await r.json()).toEqual({status});
  }
  const check=async label=>{
    await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect?.getTiming().iterations===1).map(a=>a.finished.catch(()=>{}))));
    const result=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze();
    console.log("AXE",label,info.project.name,JSON.stringify(result.violations.map(v=>[v.id,v.nodes.length,v.nodes.map(n=>n.html.slice(0,100))])));
    await page.screenshot({path:info.outputPath(label+".png")});
    expect.soft(result.violations.map(v=>v.id),label).toEqual([]);
  };
  await page.goto("/");
  await expect(page.locator("script[src*=__manus__], #manus-runtime")).toHaveCount(0);
  const login=page.getByRole("button",{name:/entrar|acessar/i}).first();
  await expect(login).toBeVisible();
  await check("public");
  await login.click();
  await page.getByRole("textbox",{name:/Usuário ou e-mail/i}).fill("paulo");
  await page.locator('input[type="password"]').fill(process.env.ROOT_INITIAL_PASSWORD);
  await page.getByRole("button",{name:"Entrar na plataforma"}).click();
  await expect(page.getByRole("heading",{name:"Seu estudo de hoje"})).toBeVisible({timeout:12000});
  await check("dashboard");
  if(info.project.name.endsWith("-mobile"))await page.getByRole("button",{name:"Abrir navegação"}).click();
  await page.getByRole("button",{name:"Alternar tema"}).click();
  await page.getByRole("button",{name:"Mapa de domínio"}).click();
  await expect(page.getByRole("heading",{name:"Mapa de domínio",level:2})).toBeVisible();
  await check("dark");
});
