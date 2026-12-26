import {expect,test} from "@playwright/test";

test("o catálogo público abre o cadastro com o plano selecionado sem iniciar cobrança",async({page})=>{
  const writes=[];
  page.on("request",request=>{
    if(request.method()==="POST"&&request.url().includes("/api/trpc/"))writes.push(new URL(request.url()).pathname);
  });
  await page.goto("/cursos");
  const choose=page.locator("article button.action-button").first();
  await expect(choose).toBeVisible({timeout:10000});
  await choose.click();
  await expect(page.getByLabel("Nome completo")).toBeVisible();
  expect(await page.evaluate(()=>sessionStorage.getItem("nucleo-purchase-plan"))).toBeTruthy();
  expect(writes).toEqual([]);
});

test("catálogo sem planos e filtros sem resultados em telas estreitas",async({page},info)=>{
  const widths=info.project.name.endsWith("mobile")?[320,360,390,414]:[768,1024,1280,1440,1920];
  const checkWidth=async()=>{
    for(const width of widths){
      await page.setViewportSize({width,height:840});
      await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)).toBeLessThanOrEqual(1);
    }
  };
  await page.goto("/cursos");
  const search=page.getByRole("searchbox");
  await expect(search).toBeVisible();
  await checkWidth();
  await search.fill("sem-resultado-de-qa-999");
  await expect(page.getByText("Nenhum curso encontrado com esses filtros")).toBeVisible();
  await page.getByRole("button",{name:"Limpar filtros"}).click();
  await expect(search).toHaveValue("");
  await page.route("**/api/trpc/**",async route=>{
    const calls=decodeURIComponent(new URL(route.request().url()).pathname).split("/").pop().split(",");
    const index=calls.indexOf("commerce.plans");
    if(index<0)return route.continue();
    const response=await route.fetch();
    const data=await response.json();
    (Array.isArray(data)?data[index]:data).result.data={json:[]};
    await route.fulfill({response,json:data});
  });
  await page.reload();
  await expect(page.getByRole("heading",{name:"Inscrições indisponíveis no momento"})).toBeVisible();
  await expect(search).toHaveCount(0);
  await expect(page.locator("article button.action-button")).toHaveCount(0);
  await checkWidth();
  await page.screenshot({path:info.outputPath("catalogo-vazio.png")});
});

test("www usa destino fixo e mantém caminho, parâmetros e codificação",async({request})=>{
  const path="/cursos?area=Sa%C3%BAde&ordem=1";
  const result=await request.get(path,{headers:{host:"www.nucleoconcursos.com"},maxRedirects:0});
  expect(result.status()).toBe(308);
  expect(result.headers().location).toBe("https://nucleoconcursos.com"+path);
  const root=await request.get(path,{headers:{host:"nucleoconcursos.com"},maxRedirects:0});
  expect(root.status()).toBe(200);
});
