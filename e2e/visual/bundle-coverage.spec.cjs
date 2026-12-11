const {test,expect}=require("@playwright/test");
const fs=require("node:fs/promises");
test("Chromium SaaS bundle execution baseline",async({page},info)=>{
 await page.setViewportSize({width:1440,height:900});
 await page.coverage.startJSCoverage({resetOnNavigation:false,reportAnonymousScripts:false});
 const {customerJourney}=require('../fixtures/saas-visual.cjs');await customerJourney(page,'urban',async()=>{});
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
