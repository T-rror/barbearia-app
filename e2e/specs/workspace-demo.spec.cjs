const {test,expect}=require("@playwright/test");
test("isolated workspace simulation operates without backend or token",async({page})=>{
 const apiCalls=[];await page.route("http://localhost:3001/**",r=>{apiCalls.push(r.request().url());return r.abort();});
 await page.goto("/painel/demo");
 await expect(page.getByText(/MODO DEMONSTRAÇÃO/)).toBeVisible();
 await expect(page.getByText("Cliente exemplo A",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Concluir agendamento"}).first().click();await page.getByRole("button",{name:"Confirmar alteração"}).click();
 await page.getByRole("button",{name:"Concluídos",exact:true}).click();await expect(page.getByText("Cliente exemplo A",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Editor visual"}).click();await page.getByLabel("Nome comercial").fill("Minha marca");await expect(page.getByRole("region",{name:"Aplicativo demonstrativo Minha marca"})).toBeVisible();
 await page.getByRole("button",{name:"Salvar exemplo local"}).click();await expect(page.getByText("Rascunho de exemplo salvo neste navegador.")).toBeVisible();
 await page.getByRole("button",{name:"Configurar espaço"}).click();await page.getByRole("button",{name:"Autônomo",exact:true}).click();await page.getByRole("button",{name:"Continuar",exact:true}).click();await page.getByLabel("Nome do espaço de exemplo").fill("Minha barbearia");await page.getByRole("button",{name:"Continuar",exact:true}).click();await page.getByRole("button",{name:"Continuar",exact:true}).click();await expect(page.getByText("Minha barbearia · Autônomo")).toBeVisible();
 await page.getByRole("button",{name:"Abrir editor de exemplo"}).click();await expect(page.getByRole("region",{name:"Editor de marca demonstrativo"})).toBeVisible();
 await expect(page.getByLabel("Nome comercial")).toHaveValue("Minha barbearia");expect(apiCalls).toEqual([]);expect(await page.evaluate(()=>localStorage.getItem("token"))).toBeNull();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
});
