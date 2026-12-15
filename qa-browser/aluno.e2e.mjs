import {expect,test} from "@playwright/test";

test("aluno salva questão da checagem e reencontra a revisão",async({page},info)=>{
  test.skip(!process.env.QA_STUDENT_PASSWORD,"Exige conta de aluno sintética matriculada.");
  const button = name=>page.getByRole("button",{name,exact:true});
  const errors=[];
  page.on("pageerror",error=>errors.push(error.name));
  await page.goto("/");
  await page.getByRole("button",{name:/entrar|acessar/i}).first().click();
  await page.getByRole("textbox",{name:/Usuário ou e-mail/i}).fill("qa-aluno-"+(info.project.name==="chromium-mobile"?"mobile":"desktop"));
  await page.locator('input[type="password"]').fill(process.env.QA_STUDENT_PASSWORD);
  await button("Entrar na plataforma").click();
  await expect(page.locator("#area-de-estudos")).toBeVisible({timeout:15000});
  await button("CERTO").click();
  const save = page.getByRole("button",{name:/Adicionar à minha revisão|Guardada na minha revisão/});
  await expect(save).toBeVisible();
  if (await save.isEnabled()) await save.click();
  await expect(button("Guardada na minha revisão")).toBeVisible();
  await page.reload();
  await expect(page.locator("#area-de-estudos")).toBeVisible();
  if(info.project.name==="chromium-mobile") await button("Abrir navegação").click();
  await expect(button("Gestão ROOT")).toHaveCount(0);
  await button("Revisão inteligente").click();
  await expect(button("Refazer agora").first()).toBeVisible();
  await button("Lembrei").first().click();
  await expect(page.getByText(/Próxima:/).first()).toBeVisible();
  expect(errors).toEqual([]);
});
