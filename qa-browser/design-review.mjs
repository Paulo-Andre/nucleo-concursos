import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { writeFileSync,mkdirSync } from "node:fs";

test("revisão visual da jornada de estudo",async({page},info)=>{
 test.setTimeout(240000);
 const mobile=info.project.name.includes("mobile");
 const dir=(process.env.VISUAL_DIR??"test-results/design")+"/"+(mobile?"mobile":"desktop");
 mkdirSync(dir,{recursive:true});
 const reports={},errors=[];
 page.on("pageerror",e=>errors.push(e.message.slice(0,160)));
 const button=name=>page.getByRole("button",{name,exact:true});
 const nav=async name=>{
   const open=button("Abrir navegação");
   if(await open.isVisible())await open.click();
   await page.locator("#study-navigation").getByRole("button",{name,exact:true}).click();
   await page.waitForTimeout(350);
 };
 const audit=async(name,axe=true)=>{
   await page.evaluate(()=>document.fonts.ready);
   await page.waitForTimeout(420);
   await page.screenshot({path:dir+"/"+name+".png",animations:"disabled"});
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   const violations=axe?(await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze()).violations.map(v=>[v.id,v.nodes.length,v.nodes.slice(0,3).map(n=>n.html.slice(0,115))]):[];
   reports[name]={overflow,violations};
   writeFileSync(dir+"/audit.json",JSON.stringify({reports,errors},null,2));
   console.log(name,overflow,violations.map(v=>v.slice(0,2)));
 };
 await page.goto("/");
 const login=page.getByRole("button",{name:/entrar|acessar/i}).first();
 await expect(login).toBeVisible();
 await audit("inicio");
 await login.click();
 await page.getByRole("textbox",{name:/Usuário ou e-mail/i}).fill("paulo");
 await page.locator('input[type="password"]').fill(process.env.ROOT_INITIAL_PASSWORD);
 await button("Entrar na plataforma").click();
 await expect(page.getByRole("heading",{name:"Seu estudo de hoje"})).toBeVisible({timeout:16000});
 await audit("painel");
 await nav("Biblioteca");
 await expect(page.getByRole("button",{name:/Abrir aula LP-01/}).first()).toBeVisible();
 await audit("biblioteca");
 await page.getByRole("button",{name:/Abrir aula LP-01/}).first().click();
 await page.waitForTimeout(500);
 await audit("aula");
 await page.reload();
 await expect(button("Abrir navegação").or(page.locator("#study-navigation")).first()).toBeAttached();
 for(const [name,file] of [["Banco de questões","questoes"],["Mapa de domínio","dominio"],["Plano de estudos","agenda"],["Treinador de erros","treinador"],["Simulados","simulados"],["Histórico","historico"],["Radar de Edital Vivo","edital"],["Gestão ROOT","gestao"]]){
   await nav(name); await audit(file,!["agenda","historico"].includes(file));
 }
 expect(errors).toEqual([]);
});
