const {test,expect}=require('@playwright/test');
const {themes,customerJourney}=require('../fixtures/saas-visual.cjs');
// The /demo lab redirects to the real product. Maintain ten states per theme and viewport.
for(const theme of themes)for(const width of [360,390,768,1440]){
 test(theme+' / '+width+'px / ten SaaS visual states',async({page},info)=>{
  await page.setViewportSize({width,height:900});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await customerJourney(page,theme,async name=>{
   await page.evaluate(()=>document.fonts.ready);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflow').toBeTruthy();
   await page.screenshot({path:info.outputPath(name+'.png'),fullPage:true,animations:'disabled'});
  });
  expect(errors).toEqual([]);
 });
}
