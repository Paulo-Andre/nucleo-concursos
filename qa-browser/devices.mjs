import {expect,test} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {mkdirSync} from "node:fs";

test("continuidade da conta e telas adaptativas",async({page},info)=>{
  test.setTimeout(180000);
  const path=(process.env.DEVICE_DIR||"test-results/devices")+"/"+info.project.name;
  mkdirSync(path,{recursive:true});
  const errors=[];
  page.on("pageerror",error=>errors.push(error.name));
  const button=name=>page.getByRole("button",{name,exact:true});
  const nav=async name=>{
    if(await button("Abrir navegação").isVisible())await button("Abrir navegação").click();
    await page.locator("#study-navigation").getByRole("button",{name,exact:true}).click();
    await page.evaluate(()=>window.scrollTo(0,0));
  };
  const capture=async file=>{
    await page.evaluate(()=>document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({path:path+"/"+file+".png",animations:"disabled"});
    expect.soft(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),file).toBe(0);
    const audit=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze();
    expect.soft(audit.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].html.slice(0,122)]),file).toEqual([]);
  };
  const save=async action=>{
    const result=page.waitForResponse(r=>r.url().includes("study.preferences.set"));
    await action();
    expect((await result).ok()).toBe(true);
  };
  await page.goto("/");
  await page.getByRole("button",{name:/entrar|acessar/i}).first().click();
  await page.getByRole("textbox",{name:/Usuário ou e-mail/i}).fill("paulo");
  await page.locator('input[type="password"]').fill(process.env.ROOT_INITIAL_PASSWORD);
  await button("Entrar na plataforma").click();
  const goal=page.getByLabel("Meta diária");
  await expect(goal).toBeVisible({timeout:15000});
  if(await button("Fechar aviso").isVisible())await button("Fechar aviso").click();
  const target=info.project.name.includes("mobile")?"20":info.project.name.includes("tablet")?"30":"50";
  await save(()=>goal.selectOption(target));
  await capture("painel");
  await nav("Banco de questões");
  const star=page.getByRole("button",{name:"Favoritar questão"}).first();
  await expect(star).toBeEnabled();
  if(await star.getAttribute("aria-pressed")!=="true")await save(()=>star.click());
  await expect(star).toHaveAttribute("aria-pressed","true");
  await page.evaluate(()=>window.scrollTo(0,0));
  await capture("questoes");
  await page.getByLabel("Pesquisar questões").fill("xxxxx-nenhuma-questao-xxxxx");
  await expect(page.getByText("Nenhuma questão nesta combinação")).toBeVisible();
  await button("Limpar filtros").click();
  await expect(page.getByLabel("Pesquisar questões")).toHaveValue("");
  // Contexto de teste efêmero. Nenhuma chave da instalação é acessada.
  await page.evaluate(()=>localStorage.clear());
  await page.reload();
  await expect(goal).toHaveValue(target,{timeout:15000});
  await nav("Banco de questões");
  await expect(star).toHaveAttribute("aria-pressed","true");
  await page.getByLabel("Somente favoritas").check();
  await expect(star).toBeVisible();
  await nav("Radar de Edital Vivo");
  await expect(button("Fixar semana")).toBeEnabled();
  await save(()=>button("Fixar semana").click());
  const task=page.getByRole("checkbox",{name:/Bloco concluído/}).first();
  await save(()=>task.check());
  await page.reload();
  await expect(goal).toBeVisible({timeout:15000});
  await nav("Radar de Edital Vivo");
  await expect(task).toBeChecked();
  page.once("dialog",d=>d.accept());
  await save(()=>button("Voltar às sugestões").click());
  await nav("Biblioteca");
  await page.getByRole("button",{name:/Abrir aula LP-01/}).first().click();
  await expect(page.locator(".lesson-article")).toBeVisible();
  await capture("aula");
  await button("Fechar aula").click();
  for(const [label,file] of [["Revisão inteligente","revisao"],["Simulados","simulados"],["Mapa de domínio","mapa"],["Gestão ROOT","gestao"]]){
    await nav(label);
    await capture(file);
  }
  if(await page.locator("#root-section-select").isVisible())await page.locator("#root-section-select").selectOption("students");
  else await page.getByRole("button",{name:/^Usuários/}).first().click();
  await expect(page.getByText("Usuários registrados").first()).toBeVisible();
  await capture("usuarios");
  expect(errors).toEqual([]);
});
