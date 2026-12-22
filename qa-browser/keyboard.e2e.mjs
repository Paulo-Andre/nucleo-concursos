import {test,expect} from "@playwright/test";

test("teclado, foco e árvore de acessibilidade",async({page,browserName},info)=>{
  const press=key=>page.keyboard.press(key);
  const reach=async (locator,reverse=false)=>{
    for(let n=0;n<65;n++){
      if(await locator.evaluate(el=>el===document.activeElement))return;
      await press(reverse?"Shift+Tab":"Tab");
    }
    await expect(locator).toBeFocused();
  };
  const button=name=>page.getByRole("button",{name,exact:true});
  await page.goto("/");
  const login=page.getByRole("button",{name:/entrar|acessar/i}).first();
  await expect(login).toBeVisible();
  await reach(login);
  await press("Enter");
  await reach(page.getByRole("textbox",{name:/Usuário ou e-mail/i}));
  await page.keyboard.type("paulo");
  await reach(page.locator('input[type="password"]'));
  await page.keyboard.type(process.env.ROOT_INITIAL_PASSWORD);
  await press("Enter");
  await expect(page.getByRole("heading",{name:"Seu estudo de hoje"})).toBeVisible({timeout:15000});
  const skip=page.getByRole("link",{name:"Pular para o conteúdo principal"});
  await reach(skip);
  await expect(skip).toBeInViewport();
  await press("Enter");
  await expect(page.locator("#area-de-estudos")).toBeFocused();
  if(info.project.name.includes("mobile")){
    const open=button("Abrir navegação");
    await reach(open);
    await press("Enter");
    await expect(button("Fechar menu de navegação")).toBeFocused();
    await press("Escape");
    await expect(open).toBeFocused();
    await press("Enter");
  }
  await reach(page.locator("#study-navigation").getByRole("button",{name:"Banco de questões",exact:true}),!info.project.name.includes("mobile"));
  await press("Enter");
  const search=page.getByRole("searchbox",{name:"Pesquisar questões"}).or(page.locator("input[aria-label='Pesquisar questões']"));
  await expect(search).toBeVisible();
  await reach(search);
  await page.keyboard.type("texto");
  await expect(search).toHaveValue("texto");
  if(browserName==="chromium"){
    const cdp=await page.context().newCDPSession(page);
    const {nodes}=await cdp.send("Accessibility.getFullAXTree");
    const names=nodes.filter(n=>!n.ignored).map(n=>[n.role?.value,n.name?.value]);
    expect(names.some(([role,name])=>["textbox","searchbox"].includes(role)&&name==="Pesquisar questões")).toBeTruthy();
    expect(names.some(([role])=>role==="main")).toBeTruthy();
    console.log("AX",info.project.name,names.length);
  }
  await page.screenshot({path:info.outputPath("teclado.png")});
});
