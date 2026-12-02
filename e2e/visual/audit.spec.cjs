const {test,expect}=require("@playwright/test");
const {AxeBuilder}=require("@axe-core/playwright");
const fs=require("node:fs/promises");
async function mode(page,name){
 const toggle=page.getByRole("button",{name:"Alternar navegação"});
 if(await toggle.isVisible()&&(await toggle.getAttribute("aria-expanded"))!=="true")await toggle.click();
 await page.getByRole("navigation",{name:"Experiências"}).getByRole("button",{name,exact:true}).click();
}
for(const width of [390,1440])test("baseline accessibility and performance "+width,async({page},info)=>{
 await page.setViewportSize({width,height:900});
 const report=[];
 async function capture(name){
  await page.evaluate(()=>document.fonts.ready);
  const a=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
  const performance=await page.evaluate(()=>{
   const n=window.performance.getEntriesByType("navigation")[0];
   const resources=window.performance.getEntriesByType("resource");
   return {navigationMs:n?.duration??null,domContentLoadedMs:n?.domContentLoadedEventEnd??null,transferBytes:resources.reduce((sum,x)=>sum+(x.transferSize||0),0),resourceCount:resources.length,largestResources:resources.filter(x=>x.transferSize>0).sort((a,b)=>b.transferSize-a.transferSize).slice(0,5).map(x=>({path:new URL(x.name).pathname,bytes:x.transferSize}))};
  });
  report.push({name,performance,violations:a.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,targets:v.nodes.map(n=>n.target)}))});
 }
 try{
  await page.goto("/");await expect(page.getByRole("heading",{level:1})).toBeVisible();await page.getByRole("img",{name:"Ambiente da Barbearia da Neguinha"}).evaluate(img=>img.decode());await capture("legacy-home");
  await page.goto("/demo");
  for(const brand of ["Urban Barber","Classic Club","Studio 21"]){await page.getByRole("button",{name:brand,exact:true}).click();await expect(page.getByRole("region",{name:"Aplicativo demonstrativo "+brand})).toBeVisible();await capture(brand);}
  await mode(page,"Editor visual");await capture("editor");
  await mode(page,"Painel SaaS");await expect(page.getByRole("region",{name:"Assistente de crescimento"})).toBeVisible();await capture("dashboard");
  await page.getByRole("button",{name:"Clientes",exact:true}).click();await capture("crm");
  await page.getByRole("button",{name:"Crescimento",exact:true}).click();await capture("club");
 }finally{await fs.writeFile(info.outputPath("audit.json"),JSON.stringify(report,null,2));for(const row of report)console.log("AUDIT "+width+" "+JSON.stringify(row));}
 // Guard the already-audited states; not a claim of WCAG conformance.
 expect(report.flatMap(row=>row.violations.map(v=>({state:row.name,id:v.id,targets:v.targets}))),"axe regressions").toEqual([]);
 expect(report.find(row=>row.name==="legacy-home").performance.transferBytes,"home resource budget (bytes)").toBeLessThan(1500000);
});
