const {test,expect}=require('@playwright/test');
const {AxeBuilder}=require('@axe-core/playwright');
for(const path of ['/signin','/signup','/agendamento']) {
  test('accessibility and keyboard: '+path,async({page})=>{
    await page.route('http://localhost:3001/**',route=>route.fulfill({status:200,headers:{'access-control-allow-origin':'*'},json:[]}));
    await page.goto(path);
    await expect(page.getByRole('heading',{level:1})).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
    await page.keyboard.press('Tab');
    expect(await page.evaluate(()=>document.activeElement!==document.body)).toBeTruthy();
    const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
    expect(result.violations).toEqual([]);
  });
}
