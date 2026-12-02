const { test, expect } = require('@playwright/test');
async function mode(page,name) {
  const toggle=page.getByRole('button',{name:'Alternar navegação'});
  if(await toggle.isVisible() && (await toggle.getAttribute('aria-expanded'))!=='true') await toggle.click();
  await page.getByRole('navigation',{name:'Experiências'}).getByRole('button',{name,exact:true}).click();
}
test('white-label presets keep the client in the selected brand',async({page})=>{
  await page.goto('/demo');
  for(const name of ['Classic Club','Studio 21','Urban Barber']){
    await page.getByRole('button',{name,exact:true}).click();
    await expect(page.getByRole('region',{name:'Aplicativo demonstrativo '+name})).toBeVisible();
  }
  await expect(page.getByRole('button',{name:'Agendar meu horário'})).toBeVisible();
});
test('booking can be simulated and cancelled without a backend mutation',async({page})=>{
  const writes=[];
  page.on('request',r=>{if(['POST','PUT','PATCH','DELETE'].includes(r.method())) writes.push(r.url());});
  await page.goto('/demo');
  await page.getByRole('button',{name:'Agendar meu horário'}).click();
  await page.getByRole('button',{name:'Continuar',exact:true}).click();
  await page.getByRole('button',{name:'10:30',exact:true}).click();
  await page.getByRole('button',{name:'Continuar',exact:true}).click();
  await page.getByRole('button',{name:'Simular confirmação'}).click();
  await expect(page.getByText('Reserva demonstrativa · sem valor real')).toBeVisible();
  await page.getByRole('button',{name:'Cancelar simulação'}).click();
  await expect(page.getByText('Nenhuma reserva simulada')).toBeVisible();
  expect(writes).toEqual([]);
});
test('editor shows live preview and contrast',async({page})=>{
  await page.goto('/demo');
  await mode(page,'Editor visual');
  await page.getByLabel('Nome comercial').fill('Barbearia Exemplo');
  await expect(page.getByRole('region',{name:'Aplicativo demonstrativo Barbearia Exemplo'})).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Contraste do botão');
  await page.getByRole('button',{name:'Prévia desktop'}).click();
  await expect(page.getByRole('button',{name:'Prévia desktop'})).toHaveAttribute('aria-pressed','true');
});
test('dashboard navigation and onboarding remain demonstrative',async({page})=>{
  await page.goto('/demo');
  await mode(page,'Painel SaaS');
  await page.getByRole('button',{name:'Ver agenda'}).click();
  await expect(page.getByRole('heading',{name:'Agenda por profissional'})).toBeVisible();
  await mode(page,'Onboarding');
  await page.getByRole('button',{name:'Continuar',exact:true}).click();
  await page.getByRole('button',{name:'Continuar',exact:true}).click();
  await expect(page.getByText('A publicação não está habilitada nesta demonstração.')).toBeVisible();
});
test('demo does not overflow the viewport',async({page})=>{
  for(const width of [360,390,768,1440]){
    await page.setViewportSize({width,height:900});
    await page.goto('/demo');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  }
});
