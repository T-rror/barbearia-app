const {test,expect}=require('@playwright/test');
const base='http://localhost:3000';
test('local preview exposes three independent profiles without bookings',async({page})=>{
 for(const [slug,name,service] of [['luiz','Luiz Barber','Corte tradicional'],['matheus','Matheus Barbearia','Degradê premium'],['imperial','Imperial Barbearia','Ritual imperial']]){
  await page.goto(base+'/b/'+slug);
  await expect(page.getByRole('heading',{name,exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{name:service,exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'Agendar horário'})).toHaveCount(0);
 }
 await page.goto(base+'/b/inexistente');
 await expect(page.getByText('Este perfil não está disponível')).toBeVisible();
});
test('tenant host rewrites without redirect and blocks crossing',async({page,request})=>{
 await page.goto('http://luiz.localhost:3000/');
 await expect(page.getByRole('heading',{name:'Luiz Barber',exact:true})).toBeVisible();
 await expect(page).toHaveURL('http://luiz.localhost:3000/');
 expect((await request.get('http://127.0.0.1:3000/b/matheus',{headers:{Host:'luiz.localhost:3000'}})).status()).toBe(404);
 expect((await request.get('http://127.0.0.1:3000/',{headers:{Host:'api.localhost:3000'}})).status()).toBe(404);
});

test('direct fixture booking never uses the legacy agenda',async({page})=>{
 await page.goto(base+'/agendamento?workspace=luiz');
 await expect(page.getByRole('heading',{name:'Agendamentos indisponíveis'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Simular reserva'})).toHaveCount(0);
 await expect(page.locator('form')).toHaveCount(0);
 await page.goto(base+'/agendamento?workspace=inexistente');
 await expect(page.getByRole('heading',{name:'Agendamentos indisponíveis'})).toBeVisible();
 await expect(page.locator('form')).toHaveCount(0);
});
