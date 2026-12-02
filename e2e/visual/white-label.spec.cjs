const {test,expect}=require("@playwright/test");
const brands=["Urban Barber","Classic Club","Studio 21"];
async function mode(page,name){
 const toggle=page.getByRole("button",{name:"Alternar navegação"});
 if(await toggle.isVisible()&&(await toggle.getAttribute("aria-expanded"))!=="true")await toggle.click();
 await page.getByRole("navigation",{name:"Experiências"}).getByRole("button",{name,exact:true}).click();
}
for(const brand of brands)for(const width of [360,390,768,1440]){
 test(brand+" / "+width+"px / ten visual states",async({page},info)=>{
  await page.setViewportSize({width,height:900});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto("/demo");
  await page.getByRole("button",{name:brand,exact:true}).click();
  const app=page.getByRole("region",{name:"Aplicativo demonstrativo "+brand});
  const capture=async name=>{
   await page.evaluate(()=>document.fonts.ready);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+" overflow").toBeTruthy();
   await page.screenshot({path:info.outputPath(name+".png"),fullPage:true,animations:"disabled"});
  };
  await expect(app).toBeVisible();await capture("01-home");
  await app.getByRole("button",{name:"Agendar meu horário"}).click();await expect(app.getByText("Etapa 1/3")).toBeVisible();await capture("02-service");
  await app.getByRole("button",{name:"Continuar",exact:true}).click();await expect(app.getByText("Etapa 2/3")).toBeVisible();await capture("03-times");
  await app.getByRole("button",{name:"Continuar",exact:true}).click();await expect(app.getByText("Etapa 3/3")).toBeVisible();await capture("04-review");
  await app.getByRole("button",{name:"Simular confirmação"}).click();await expect(app.getByText("Reserva demonstrativa · sem valor real")).toBeVisible();await capture("05-reservations");
  await app.getByRole("button",{name:"Perfil",exact:true}).click();await expect(app.getByRole("heading",{name:"Meu perfil"})).toBeVisible();await capture("06-profile");
  await app.getByRole("button",{name:"Meus benefícios"}).click();await expect(app.getByRole("heading",{name:"Clube e benefícios"})).toBeVisible();await capture("07-benefits");
  await mode(page,"Editor visual");await expect(page.getByText("Prévia ao vivo")).toBeVisible();await capture("08-editor");
  await mode(page,"Painel SaaS");await expect(page.getByRole("region",{name:"Assistente de crescimento"})).toBeVisible();await capture("09-dashboard");
  await mode(page,"Onboarding");await expect(page.getByRole("heading",{name:"Seu aplicativo começa aqui."})).toBeVisible();await capture("10-onboarding");
  expect(errors).toEqual([]);
 });
}
