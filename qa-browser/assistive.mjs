import {createInterface} from "node:readline";
import {spawn} from "node:child_process";
import {firefox} from "playwright";
import {fileURLToPath} from "node:url";
import {strict as assert} from "node:assert";

if(!process.env.DISPLAY||!process.env.DBUS_SESSION_BUS_ADDRESS||
   process.env.NODE_ENV!=="test"||!process.env.DATABASE_URL?.endsWith("@127.0.0.1:3306/nucleo_qa"))
  throw Error("Requer o ambiente gráfico isolado de QA.");

const browser=await firefox.launch({headless:false,firefoxUserPrefs:{"accessibility.force_disabled":-1}});
const listener=spawn("python3",[fileURLToPath(new URL("./assistive-focus.py",import.meta.url)),
  "Pular para o conteúdo principal","Banco de questões","Pesquisar questões"],{stdio:["ignore","pipe","inherit"]});
const lines=createInterface({input:listener.stdout})[Symbol.asyncIterator]();
const expectLine=async expected=>{
  const timer=setTimeout(()=>listener.kill(),10000);
  try{
    const {value}=await lines.next();
    assert.equal(value,expected);
    console.log(value);
  }finally{clearTimeout(timer);}
};
try{
  await expectLine("READY");
  const page=await browser.newPage({viewport:{width:1280,height:800}});
  const probe=async(target,name)=>{
    await target.waitFor();
    for(let step=0;step<45;step++){
      if(await target.evaluate(el=>el===document.activeElement))break;
      await page.keyboard.press("Tab");
    }
    assert.ok(await target.evaluate(el=>el===document.activeElement));
    await expectLine("AT-SPI OK "+name);
  };
  await page.goto("http://127.0.0.1:3000/");
  await page.getByRole("button",{name:/entrar|acessar/i}).first().click();
  await page.getByRole("textbox",{name:/Usuário ou e-mail/i}).fill("paulo");
  await page.locator('input[type="password"]').fill(process.env.ROOT_INITIAL_PASSWORD);
  await page.keyboard.press("Enter");
  await page.getByRole("heading",{name:"Seu estudo de hoje"}).waitFor({timeout:15000});
  const skip="Pular para o conteúdo principal";
  await probe(page.getByRole("link",{name:skip}),skip);
  const bank="Banco de questões";
  await probe(page.locator("#study-navigation").getByRole("button",{name:bank,exact:true}),bank);
  await page.keyboard.press("Enter");
  await probe(page.locator("input[aria-label='Pesquisar questões']"),"Pesquisar questões");
}finally{
  listener.kill();
  await browser.close();
}
