import {expect,test} from "@playwright/test";

test("apostila privada exige sessão e vínculo e aceita leitura parcial do administrador",async({page,request,baseURL},info)=>{
  test.skip(!info.project.name.includes("desktop")||!info.project.name.includes("chromium"),"Um perfil basta para a política HTTP");
  test.skip(process.env.LOCAL_STORAGE_DIR!=="/tmp/nucleo-pdf-qa"||baseURL!=="http://127.0.0.1:3000"||
    !process.env.DATABASE_URL?.endsWith("/nucleo_qa"),"Requer servidor de QA com volume temporário");
  const fixture=await page.context().newPage();
  await fixture.setContent("<h1>Material reservado de QA</h1>");
  const bytes=await fixture.pdf();
  await fixture.close();
  const post=(client,method,json)=>client.post("/api/trpc/"+method,{data:{json},maxRedirects:0});
  const login=await post(page.request,"auth.login",{identifier:"paulo",password:process.env.ROOT_INITIAL_PASSWORD});
  expect(login.status()).toBe(200);
  const body={fileName:"reservado.pdf",base64:bytes.toString("base64"),mimeType:"application/pdf"};
  const upload=await post(page.request,"admin.contents.uploadPdf",body);
  expect(upload.status()).toBe(200);
  const path=(await upload.json()).result.data.json.url;
  expect(path).toMatch(/^\/manus-storage\/content-pdfs\//);
  expect((await request.get(path)).status()).toBe(403);
  const student=await post(request,"auth.login",{identifier:"qa-aluno-desktop",password:process.env.QA_STUDENT_PASSWORD});
  expect(student.status()).toBe(200);
  expect((await request.get(path)).status()).toBe(403);
  expect((await post(request,"admin.contents.uploadPdf",body)).status()).toBe(403);
  const part=await page.request.get(path,{headers:{Range:"bytes=0-4"}});
  expect(part.status()).toBe(206);
  expect(part.headers()["cache-control"]).toContain("no-store");
  expect(part.headers()["x-frame-options"]).toBe("SAMEORIGIN");
  expect(await part.text()).toBe("%PDF-");
});
