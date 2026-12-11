const {test,expect}=require('@playwright/test');
// The demo lab routes were intentionally retired in the current product.
test('retired public demo redirects to the real home',async({page})=>{
 await page.goto('/demo');await expect(page).toHaveURL(/\/$/);
 await expect(page.getByRole('heading',{level:1})).toBeVisible();
});
test('retired workspace demo does not bypass authentication',async({page})=>{
 await page.goto('/painel/demo');await expect(page).toHaveURL(/\/signin$/);
 await expect(page.getByLabel('E-mail',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>localStorage.getItem('token'))).toBeNull();
});
