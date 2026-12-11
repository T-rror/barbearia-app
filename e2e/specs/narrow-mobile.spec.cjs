const {test,expect}=require("@playwright/test");
test("home supports current customer journey on a narrow phone",async({page})=>{
 await page.setViewportSize({width:320,height:800});await page.goto("/");
 await expect(page.getByRole("heading",{level:1})).toBeVisible();
 await page.getByRole("tab",{name:"Sou cliente"}).click();
 await expect(page.getByRole("link",{name:"Agendar horário"})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
});
test("public tenant profile fits a 320px phone",async({page})=>{
 await page.setViewportSize({width:320,height:800});
 const headers={'access-control-allow-origin':'*'};
 await page.route('**/public/barbershops/qa-narrow',route=>route.fulfill({status:200,headers,json:{name:'Barbearia com um nome comercial comprido',slug:'qa-narrow',timezone:'America/Sao_Paulo',bookingEnabled:true,brand:{id:'urban',tag:'Identidade QA'},services:[{id:'service',name:'Corte',priceCents:4000,durationMinutes:40}],professionals:[{id:'professional',name:'Equipe QA'}]}}));
 await page.goto('/b/qa-narrow');
 await expect(page.getByRole('heading',{name:'Barbearia com um nome comercial comprido',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Agendar horário',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
});
