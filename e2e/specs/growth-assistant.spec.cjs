const {test,expect}=require("@playwright/test");
test("assistant calculates and explains demo goals, supports dismissal and navigation",async({page})=>{
 await page.goto("/demo");
 const toggle=page.getByRole("button",{name:"Alternar navegação"});if(await toggle.isVisible())await toggle.click();
 await page.getByRole("navigation",{name:"Experiências"}).getByRole("button",{name:"Painel SaaS"}).click();
 const assistant=page.getByRole("region",{name:"Assistente de crescimento"});
 await expect(assistant).toBeVisible();
 await expect(assistant.getByText("70% realizado")).toBeVisible();
 await assistant.getByRole("slider",{name:"Vagas por dia"}).fill("4");
 await expect(assistant.getByText(/A meta excede a capacidade informada/)).toContainText("excede a capacidade");
 await assistant.getByLabel("Escolha uma pergunta").selectOption("capacity");
 await expect(assistant.getByText(/capacidade informada não cobre/)).toBeVisible();
 await assistant.getByRole("button",{name:"Dispensar"}).first().click();
 await expect(assistant.getByText("Revisar confirmações",{exact:true})).toHaveCount(0);
 await assistant.getByRole("button",{name:"Restaurar sugestões"}).click();
 await expect(assistant.getByText("Revisar confirmações",{exact:true})).toBeVisible();
 await assistant.getByRole("button",{name:"Revisar",exact:true}).first().click();
 await expect(page.getByRole("heading",{name:"Agenda por profissional"})).toBeVisible();
});
