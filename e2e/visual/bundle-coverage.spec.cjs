const {test,expect}=require("@playwright/test");
const fs=require("node:fs/promises");
test("Chromium demo bundle execution baseline",async({page},info)=>{
 await page.setViewportSize({width:1440,height:900});
 await page.coverage.startJSCoverage({resetOnNavigation:false,reportAnonymousScripts:false});
 await page.goto("/demo");
 const mode=async name=>page.getByRole("navigation",{name:"Experiências"}).getByRole("button",{name,exact:true}).click();
 await page.getByRole("button",{name:"Agendar meu horário"}).click();
 await page.getByRole("button",{name:"Continuar",exact:true}).click();await page.getByRole("button",{name:"Continuar",exact:true}).click();await page.getByRole("button",{name:"Simular confirmação"}).click();
 await mode("Editor visual");await page.getByLabel("Nome comercial").fill("Barbearia teste");
 await mode("Painel SaaS");await page.getByRole("slider",{name:"Meta mensal (R$)"}).fill("15000");
 await page.getByRole("button",{name:"Clientes",exact:true}).click();
 await page.getByLabel("Segmento").selectOption("eligible");
 await page.getByRole("button",{name:"Crescimento",exact:true}).click();await page.getByRole("slider",{name:"Assinantes simulados"}).fill("30");
 await mode("Onboarding");await expect(page.getByRole("heading",{name:"Seu aplicativo começa aqui."})).toBeVisible();
 const entries=await page.coverage.stopJSCoverage();
 const bundles=entries.filter(e=>e.url.includes("/_next/static/chunks/")&&e.text).map(e=>{
  const ranges=e.ranges.slice().sort((a,b)=>a.start-b.start);let used=0,end=0;for(const r of ranges){used+=Math.max(0,r.end-Math.max(end,r.start));end=Math.max(end,r.end);}
  return {path:new URL(e.url).pathname,total:e.text.length,executed:used};
 });
 if(!bundles.length){console.log("BUNDLE_BASELINE unavailable: "+JSON.stringify(entries.map(e=>({url:e.url,length:e.text?.length}))));await fs.writeFile(info.outputPath("bundle-coverage.json"),JSON.stringify({status:"unavailable",reason:"No matched generated chunks",entries:entries.map(e=>({url:e.url,length:e.text?.length}))},null,2));test.skip(true,"Browser did not expose matching generated chunks; source coverage remains pending.");}
 const total=bundles.reduce((a,b)=>a+b.total,0),executed=bundles.reduce((a,b)=>a+b.executed,0);
 const summary={totalGeneratedCharacters:total,executedGeneratedCharacters:executed,percent:100*executed/total,bundles};
 await fs.writeFile(info.outputPath("bundle-coverage.json"),JSON.stringify(summary,null,2));
 console.log("BUNDLE_BASELINE "+JSON.stringify({total,executed,percent:summary.percent,bundles:bundles.length}));
 // Includes framework and generated code; no claim about source-level component coverage.
});
