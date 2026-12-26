import { expect, test } from "@playwright/test";

test("Prévia parcial de planilha e troca de seleção", async ({page}, info) => {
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
  if(info.project.name.endsWith("-mobile"))await page.locator("#root-section-select").selectOption("contents");
  else await page.getByRole("button",{name:/^Conteúdos/}).first().click();
  await button("Importar Excel").click();
  await page.getByLabel(/Planilha .xlsx ou .csv/).setInputFiles({
    name:"selecao.csv",mimeType:"text/csv",
    buffer:Buffer.from("titulo;disciplina_ids;status\nPrévia de QA;1;draft\nErro intencional;999999999;draft\n"),
  });
  const field=page.getByLabel(/Linhas específicas para reprocessar/);
  await field.fill("2,2");
  await button("Validar e visualizar").click();
  await expect(page.getByText(/remova repetições/)).toBeVisible();
  await field.fill("2");
  await button("Validar e visualizar").click();
  const confirm=page.getByRole("button",{name:/^Confirmar:/});
  await expect(confirm).toBeEnabled();
  await expect(page.getByText("Prévia de QA",{exact:true})).toBeVisible();
  await field.fill("3");
  await expect(confirm).toHaveCount(0);
  await button("Validar e visualizar").click();
  await expect(page.getByText(/ID de disciplina não encontrado/)).toBeVisible();
  await expect(confirm).toHaveCount(0);
  const partial={
    name:"retomada.csv",mimeType:"text/csv",
    buffer:Buffer.from("titulo;disciplina_ids;status\nQA "+crypto.randomUUID()+";1;draft\n\nPendente;999999999;draft\n"),
  };
  const upload=page.getByLabel(/Planilha .xlsx ou .csv/);
  await upload.setInputFiles(partial);
  await field.fill("2");
  await button("Validar e visualizar").click();
  page.once("dialog",dialog=>dialog.accept());
  await confirm.click();
  await expect(page.getByText(/Seleção confirmada/)).toBeVisible();
  await upload.setInputFiles(partial);
  await expect(field).toHaveValue("");
  await button("Validar e visualizar").click();
  await button("Selecionar linha pendente").click();
  await expect(field).toHaveValue("4");
  await expect(confirm).toHaveCount(0);
  expect(errors).toEqual([]);
});
