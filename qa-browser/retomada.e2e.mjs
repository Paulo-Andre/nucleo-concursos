import { expect, test } from "@playwright/test";

test("Auditoria, medalhas e recuperação de rascunho alterado", async ({page}, info) => {
  test.setTimeout(80000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.name));
  await page.goto("/");
  const button = name => page.getByRole("button",{name, exact:true});
  const openMenu = async () => {
    if (await button("Abrir navegação").isVisible()) await button("Abrir navegação").click();
  };
  await page.getByRole("button",{name:/entrar|acessar/i}).first().click();
  await page.getByRole("textbox",{name:/Usuário ou e-mail/i}).fill("paulo");
  await page.locator('input[type="password"]').fill(process.env.ROOT_INITIAL_PASSWORD ?? "");
  await button("Entrar na plataforma").click();
  await expect(page.locator("#area-de-estudos")).toBeVisible({timeout:15000});
  await openMenu();
  await button("Gestão ROOT").click();
  const select=async (id,name)=>{
    if(info.project.name.endsWith("-mobile"))await page.locator("#root-section-select").selectOption(id);
    else await page.locator(".nc-admin>aside nav").getByRole("button",{name}).click();
  };
  await select("students",/^Usuários/);
  const audit=page.getByRole("region",{name:"Auditoria administrativa"});
  await audit.getByRole("searchbox").fill("ação de QA inexistente");
  await audit.getByRole("button",{name:"Filtrar",exact:true}).click();
  await expect(audit.getByText("Nenhuma ação encontrada.")).toBeVisible();
  await select("competition",/^Competição/);
  await page.getByLabel("Desafio mensal").selectOption("2");
  await expect(page.locator('input[value="Medalha 1"]')).toBeVisible();
  await button("Fechar administração").click();
  await openMenu();
  await button("Banco de questões").click();
  await page.getByLabel("Quantidade",{exact:false}).first().selectOption("10");
  await page.getByRole("button",{name:/Modo prova · 10 /}).click();
  const answer=page.locator("fieldset button[aria-pressed]").first();
  await answer.click();
  await page.addInitScript(()=>{
    if(window.top!==window)return;
    const key=Object.keys(sessionStorage).find(k=>k.endsWith(":attempt"));
    if(!key)return;
    const draft=JSON.parse(sessionStorage.getItem(key));
    draft.entries[1].version+=1;
    sessionStorage.setItem(key,JSON.stringify(draft));
  });
  await page.reload();
  await expect(button("Recuperar questões disponíveis")).toBeVisible({timeout:15000});
  page.once("dialog",dialog=>dialog.accept());
  await button("Recuperar questões disponíveis").click();
  await expect(answer).toHaveAttribute("aria-pressed","true");
  expect(await page.evaluate(()=>JSON.parse(sessionStorage.getItem(Object.keys(sessionStorage).find(k=>k.endsWith(":attempt")))).entries.length)).toBe(9);
  expect(errors).toEqual([]);
});
