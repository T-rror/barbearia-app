const {test,expect}=require("@playwright/test");
async function editor(page){await page.goto("/demo");const toggle=page.getByRole("button",{name:"Alternar navegação"});if(await toggle.isVisible())await toggle.click();await page.getByRole("navigation",{name:"Experiências"}).getByRole("button",{name:"Editor visual"}).click();}
test("brand editor saves, isolates, restores and deletes local drafts",async({page})=>{
 await editor(page);await page.getByLabel("Nome comercial").fill("Minha barbearia");await page.getByLabel("Composição").selectOption("editorial");await page.getByLabel("Cor principal").fill("#ffffff");await expect(page.getByLabel("Texto do botão")).toHaveValue("#000000");await page.getByRole("button",{name:"Salvar rascunho local"}).click();await expect(page.getByText("Rascunho salvo neste navegador.")).toBeVisible();
 await page.getByRole("button",{name:"Studio 21",exact:true}).click();await page.getByRole("button",{name:"Recuperar rascunho"}).click();await expect(page.getByText("Nenhum rascunho válido para esta marca.")).toBeVisible();
 await page.reload();const toggle=page.getByRole("button",{name:"Alternar navegação"});if(await toggle.isVisible())await toggle.click();await page.getByRole("navigation",{name:"Experiências"}).getByRole("button",{name:"Editor visual"}).click();
 await page.getByRole("button",{name:"Recuperar rascunho"}).click();await expect(page.getByRole("region",{name:"Aplicativo demonstrativo Minha barbearia"})).toBeVisible();await expect(page.getByLabel("Composição")).toHaveValue("editorial");
 await page.getByRole("button",{name:"Excluir rascunho local"}).click();await page.getByRole("button",{name:"Restaurar tema"}).click();await expect(page.getByLabel("Nome comercial")).toHaveValue("Urban Barber");await page.getByRole("button",{name:"Recuperar rascunho"}).click();await expect(page.getByText("Nenhum rascunho válido para esta marca.")).toBeVisible();
});

test("custom colors preserve text contrast in the branded preview",async({page})=>{
 await editor(page);const app=page.getByRole("region",{name:"Aplicativo demonstrativo Urban Barber"});
 await page.getByLabel("Cor principal").fill("#222222");
 await page.getByLabel("Texto do botão").selectOption("#000000");
 await expect(page.getByRole("status")).toContainText("prévia utiliza texto seguro");
 const cta=app.getByRole("button",{name:"Agendar meu horário"});
 await expect(cta).toHaveCSS("color","rgb(255, 255, 255)");
 await expect(app.getByRole("button",{name:"Início",exact:true})).toHaveCSS("color","rgb(245, 242, 237)");
 await cta.focus();await expect(cta).toBeFocused();await page.keyboard.press("Enter");await expect(app.getByText("Etapa 1/3")).toBeVisible();
});
