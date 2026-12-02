const {test,expect}=require("@playwright/test");
const {randomUUID}=require("node:crypto");
const API="http://localhost:3001";
test("real catalog: admin creates service and professional, public reads, deactivation persists",async({page,request})=>{
 const suffix=randomUUID().slice(0,8),service="Corte "+suffix,professional="Profissional "+suffix;
 await page.goto("/signin");await page.getByLabel("E-mail",{exact:true}).fill("admin-fixture@example.test");await page.getByLabel("Senha",{exact:true}).fill("fixture-password-123");await page.getByRole("button",{name:"Entrar",exact:true}).click();await expect(page).toHaveURL(/\/admin$/);
 await page.goto("/admin/catalogo");
 await page.getByLabel("Nome do serviço").fill(service);await page.getByLabel("Preço (R$)").fill("50");await page.getByLabel("Duração (minutos)").fill("40");await page.getByRole("button",{name:"Cadastrar serviço"}).click();
 await expect(page.getByRole("heading",{name:service,exact:true})).toBeVisible();
 await page.getByLabel("Nome do profissional").fill(professional);await page.getByRole("button",{name:"Cadastrar profissional"}).click();
 await expect(page.getByRole("heading",{name:professional,exact:true})).toBeVisible();
 await page.goto("/catalogo");await expect(page.getByRole("heading",{name:service,exact:true})).toBeVisible();await expect(page.getByRole("heading",{name:professional,exact:true})).toBeVisible();
 const publicServices=await request.get(API+"/catalog/services");expect(publicServices.status()).toBe(200);expect((await publicServices.json()).find(s=>s.name===service).priceCents).toBe(5000);
 await page.goto("/admin/catalogo");await page.locator("article").filter({has:page.getByRole("heading",{name:service,exact:true})}).getByRole("button",{name:"Desativar"}).click();
 await expect(page.locator("article").filter({has:page.getByRole("heading",{name:service,exact:true})}).getByRole("button",{name:"Reativar"})).toBeVisible();
 await page.goto("/catalogo");await expect(page.getByRole("heading",{name:professional,exact:true})).toBeVisible();await expect(page.getByRole("heading",{name:service,exact:true})).toHaveCount(0);
 expect((await request.get(API+"/catalog/admin/services")).status()).toBe(401);
});
