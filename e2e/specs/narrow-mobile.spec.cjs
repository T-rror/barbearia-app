const {test,expect}=require("@playwright/test");
test("home uses optimized responsive hero and fits a narrow phone",async({page})=>{
 await page.setViewportSize({width:320,height:800});await page.goto("/");
 const hero=page.getByRole("img",{name:"Ambiente da Barbearia da Neguinha"});
 await hero.evaluate(img=>img.decode());
 expect(await hero.evaluate(img=>({optimized:new URL(img.currentSrc).pathname==="/_next/image",loaded:img.naturalWidth>0}))).toEqual({optimized:true,loaded:true});
 await expect(page.getByRole("link",{name:"Agendar horário"})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
});
test("white-label client and editor fit a 320px phone",async({page})=>{
 await page.setViewportSize({width:320,height:800});await page.goto("/demo");
 const app=page.getByRole("region",{name:"Aplicativo demonstrativo Urban Barber"});
 await expect(app).toBeVisible();
 const fits=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 await fits();
 await page.getByRole("button",{name:"Alternar navegação"}).click();
 await page.getByRole("navigation",{name:"Experiências"}).getByRole("button",{name:"Editor visual"}).click();
 await page.getByLabel("Nome comercial").fill("Barbearia com um nome comercial comprido");
 await fits();
 await page.getByRole("button",{name:"Salvar rascunho local"}).click();await expect(page.getByText("Rascunho salvo neste navegador.")).toBeVisible();
});
