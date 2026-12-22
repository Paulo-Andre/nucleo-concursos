import {expect,test} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("contraste da vitrine e painel com cores institucionais conflitantes",async({page},info)=>{
  test.setTimeout(140000);
  let brand={};
  await page.route("**/api/trpc/**",async route=>{
    if(!route.request().url().includes("platform.settings"))return route.continue();
    const response=await route.fetch(),data=await response.json();
    for(const item of Array.isArray(data)?data:[data]){
      const config=item.result?.data?.json;
      if(config?.primaryColor)Object.assign(config,brand,{brandName:"Marca de QA"});
    }
    await route.fulfill({response,json:data});
  });
  async function audit(label){
    await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect?.getTiming().iterations===1).map(a=>a.finished.catch(()=>{}))));
    const result=await new AxeBuilder({page}).withRules(["color-contrast"]).analyze();
    const nodes=result.violations.flatMap(v=>v.nodes);
    console.log("CONTRASTE",label,nodes.length);
    for(const node of nodes.slice(0,12))console.log(node.html.slice(0,116),node.failureSummary?.match(/foreground color: .*?background color: .{7}/)?.[0]);
    expect.soft(nodes.length,label).toBe(0);
  }
  for(const [bg,card,primary] of [["#000000","#ffffff","#ffffff"],["#fffeee","#111111","#808080"],["#767676","#767676","#767676"]]){
    brand={primaryColor:primary,heroTextColor:primary,heroMutedTextColor:primary,accentColor:primary,accentTextColor:primary,
      backgroundColor:bg,textColor:bg,mutedTextColor:bg,surfaceColor:card,cardColor:card,iconColor:card};
    await page.goto("/");
    await expect(page.getByText("Marca de QA",{exact:true}).first()).toBeVisible();
    await audit("vitrine "+bg);
  }
  brand={...brand,primaryColor:"#ffffff",cardColor:"#000000",backgroundColor:"#ffffff",textColor:"#000000",iconColor:"#000000"};
  await page.getByRole("button",{name:/entrar|acessar/i}).first().click();
  await page.getByRole("textbox",{name:/Usuário ou e-mail/i}).fill("paulo");
  await page.locator('input[type="password"]').fill(process.env.ROOT_INITIAL_PASSWORD);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading",{name:"Seu estudo de hoje"})).toBeVisible({timeout:15000});
  await page.reload();
  await expect(page.getByRole("heading",{name:"Seu estudo de hoje"})).toBeVisible({timeout:15000});
  await audit("painel "+info.project.name);
});
