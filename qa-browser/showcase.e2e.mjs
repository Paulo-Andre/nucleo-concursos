import {test,expect} from "@playwright/test";
test("demonstração interativa e catálogo sem inscrições",async({page},info)=>{
  await page.route("**/api/trpc/**",async route=>{
    const calls=decodeURIComponent(new URL(route.request().url()).pathname).split("/").pop().split(",");
    const index=calls.indexOf("commerce.plans");
    if(index<0)return route.continue();
    const response=await route.fetch();
    const data=await response.json();
    const result=(Array.isArray(data)?data[index]:data).result;
    result.data={json:[]};
    await route.fulfill({response,json:data});
  });
  await page.goto("/");
  const tour=page.locator(".nc-tour");
  await expect(tour).toBeVisible();
  for(const width of info.project.name.endsWith("mobile")?[320,360,390]:[414,768,1024,1280,1920,1440]){
    await page.setViewportSize({width,height:900});
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)).toBeLessThanOrEqual(1);
  }
  await tour.getByRole("button",{name:"Simulado",exact:true}).press("Enter");
  await tour.getByRole("button",{name:"Certo",exact:true}).press("Space");
  await expect(tour.getByRole("status")).toContainText("Você acertou");
  await tour.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
  await page.screenshot({path:info.outputPath("previa.png"),animations:"disabled"});
  await tour.getByRole("button",{name:"Revisão",exact:true}).click();
  await tour.getByText("Revelar resposta").click();
  await expect(tour.getByText(/O desconto é a parte/)).toBeVisible();
  await expect(page.getByText("Inscrições indisponíveis no momento")).toBeVisible();
});
