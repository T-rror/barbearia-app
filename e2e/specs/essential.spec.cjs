const { test, expect } = require('@playwright/test');
const { AxeBuilder } = require('@axe-core/playwright');
const token = (role) => [Buffer.from('{}').toString('base64url'), Buffer.from(JSON.stringify({id:'fixture',name:'Teste',role,exp:4102444800})).toString('base64url'), 'fixture'].join('.');
const cors = {'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,PATCH,OPTIONS','access-control-allow-headers':'authorization,content-type'};
async function mockApi(page, role='CLIENTE') {
  let pending = [{id:'fixture-1',name:'Cliente Teste',phone:'21999999999',service:'Corte',date:'2030-01-01',time:'09:00'}], completed=[], cancelled=[];
  await page.route('http://localhost:3001/**', async route => {
    const req=route.request(), path=new URL(req.url()).pathname, method=req.method();
    const reply=(json,status=200)=>route.fulfill({status,headers:cors,json});
    if(method==='OPTIONS') return route.fulfill({status:204,headers:cors});
    if(path==='/auth/signup') return reply({id:'fixture'},201);
    if(path==='/auth/signin') return req.postDataJSON().password==='wrong' ? reply({message:'Invalid credentials'},401) : reply({accessToken:token(role),role},201);
    if(path==='/auth/me') return reply({role});
    if(path.startsWith('/appointment/by-date/')) return reply([{time:'09:00'}]);
    if(path==='/appointment/check') return reply({exists:false});
    if(path==='/appointment' && method==='GET') return reply({pendentes:pending,concluidos:completed,cancelados:cancelled});
    if(path==='/appointment' && method==='POST') return reply({message:'ok'},201);
    if(path==='/appointment/admin') { pending.push({...req.postDataJSON(),id:'fixture-2'}); return reply({message:'ok'},201); }
    if(path.endsWith('/concluir') || path.endsWith('/cancelar')) { const id=path.split('/')[2]; const item=pending.find(x=>x.id===id); pending=pending.filter(x=>x.id!==id); if(item) (path.endsWith('/concluir')?completed:cancelled).push(item); return reply({success:true}); }
    return reply({message:'Unexpected route'},404);
  });
}
async function seed(page,role='CLIENTE') { await page.addInitScript(t=>localStorage.setItem('token',t),token(role)); }
async function noOverflow(page) { expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1)).toBeTruthy(); }
test('home: navigation, responsive layout and accessibility',async({page},info)=>{
  await page.goto('/'); await expect(page.getByRole('heading',{level:1})).toBeVisible();
  await noOverflow(page);
  const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze(); expect(result.violations).toEqual([]);
  await page.screenshot({path:info.outputPath('home.png'),fullPage:true});
  await page.getByRole('tab',{name:'Sou cliente'}).click(); await page.getByRole('link',{name:'Agendar horário'}).click(); await expect(page).toHaveURL(/\/agendamento$/);
});
test('login: required fields and invalid credentials',async({page})=>{
  await mockApi(page); await page.goto('/signin'); await page.getByRole('button',{name:'Entrar'}).click();
  await expect(page.getByText('Informe seu e-mail')).toBeVisible();
  await page.getByLabel('E-mail',{exact:true}).fill('test@example.test'); await page.getByLabel('Senha',{exact:true}).fill('wrong');
  await page.getByRole('button',{name:'Entrar'}).click(); await expect(page.getByRole('main').getByRole('alert')).toContainText('incorretos'); await expect(page).toHaveURL(/\/signin$/);
});
test('login: customer redirected to booking',async({page})=>{
  await mockApi(page); await page.goto('/signin'); await page.getByLabel('E-mail',{exact:true}).fill('test@example.test');await page.getByLabel('Senha',{exact:true}).fill('example-password');await page.getByRole('button',{name:'Entrar'}).click();await expect(page).toHaveURL(/\/agendamento$/);
});
test('signup: password mismatch then automatic login',async({page})=>{
  await mockApi(page);await page.goto('/signup');await noOverflow(page);
  for(const [label,value] of [['Nome','Cliente Teste'],['Telefone','21999999999'],['E-mail','test@example.test'],['Senha','example-password'],['Confirmar senha','different']]) await page.getByLabel(label,{exact:true}).fill(value);
  await page.getByRole('button',{name:'Criar Conta'}).click();await expect(page.getByText('Senhas não coincidem')).toBeVisible();
  await page.getByLabel('Confirmar senha',{exact:true}).fill('example-password');await page.getByRole('button',{name:'Criar Conta'}).click();await expect(page).toHaveURL(/\/agendamento$/);
});
test('booking: excludes occupied slot and submits selected service',async({page})=>{
  await mockApi(page);await seed(page);await page.goto('/agendamento');await noOverflow(page);
  await page.getByLabel('Data',{exact:true}).fill('2030-01-01');await expect(page.getByLabel('Horário').locator('option[value="09:40"]')).toHaveCount(1);await expect(page.getByLabel('Horário').locator('option[value="09:00"]')).toHaveCount(0);
  await page.getByLabel('Horário').selectOption('09:40');await page.getByLabel('Serviço').selectOption('corte');
  const request=page.waitForRequest(r=>r.url().endsWith('/appointment')&&r.method()==='POST');
  await page.getByRole('button',{name:'Agendar',exact:true}).click();
  expect((await request).postDataJSON()).toEqual({date:'2030-01-01',time:'09:40',service:'corte'});await expect(page.getByRole('heading',{name:'Agendamento realizado!'})).toBeVisible();
});
test('admin: rejects anonymous and customer',async({page})=>{
  await page.goto('/admin');await expect(page).toHaveURL(/\/signin$/);
  await seed(page);await page.goto('/admin');await expect(page).toHaveURL(/\/signin$/);
});
test('admin: create, complete, cancel and logout',async({page})=>{
  await mockApi(page,'ADMIN');await page.goto('/');await page.evaluate(t=>localStorage.setItem('token',t),token('ADMIN'));await page.goto('/admin');
  await expect(page.getByText('Cliente Teste',{exact:true})).toBeVisible();await noOverflow(page);
  await page.getByRole('button',{name:'Concluir agendamento'}).click();await page.getByRole('button',{name:'Confirmar alteração'}).click();await page.getByRole('button',{name:'Concluídos',exact:true}).click();await expect(page.getByText('Cliente Teste',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Novo agendamento'}).click();await page.getByPlaceholder('Nome').fill('Novo Cliente');await page.getByPlaceholder('Telefone').fill('21999999999');await page.getByPlaceholder('Serviço').fill('Corte');await page.locator('input[type=date]').fill('2030-01-01');await page.locator('input[type=time]').fill('10:00');
  await page.getByRole('button',{name:'Criar',exact:true}).click();await expect(page.getByText('Novo Cliente',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Cancelar agendamento'}).click();await page.getByRole('button',{name:'Confirmar alteração'}).click();await page.getByRole('button',{name:'Cancelados',exact:true}).click();await expect(page.getByText('Novo Cliente',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Sair'}).click();await expect(page).toHaveURL(/\/signin$/);expect(await page.evaluate(()=>localStorage.getItem('token'))).toBeNull();
});

test('booking: availability network error is recoverable without exposing fake slots',async({page})=>{
 await mockApi(page);await seed(page);let fail=true;
 await page.route('**/appointment/by-date/**',r=>r.fulfill({status:fail?503:200,headers:cors,json:fail?{message:'Unavailable'}:[]}));
 await page.goto('/agendamento');await expect(page.getByRole('main').getByRole('alert')).toContainText('Não foi possível consultar');
 await expect(page.getByRole('button',{name:'Agendar',exact:true})).toBeDisabled();
 fail=false;await page.getByRole('button',{name:'Tentar novamente'}).click();
 await page.getByLabel('Data',{exact:true}).fill('2030-01-01');await expect(page.getByLabel('Horário')).toBeEnabled();
});
test('booking: slot becomes occupied before confirmation',async({page})=>{
 await mockApi(page);await seed(page);
 await page.route('**/appointment/check?*',r=>r.fulfill({status:200,headers:cors,json:{exists:true}}));
 await page.goto('/agendamento');await page.getByLabel('Data',{exact:true}).fill('2030-01-01');
 await page.getByLabel('Horário').selectOption('09:40');await page.getByLabel('Serviço').selectOption('corte');
 await page.getByRole('button',{name:'Agendar',exact:true}).click();await expect(page.getByRole('main').getByRole('alert')).toContainText('indisponível');
 await expect(page.getByLabel('Horário')).toHaveValue('');
});
test('login: password visibility and keyboard labels',async({page})=>{
 await page.goto('/signin');const password=page.getByLabel('Senha',{exact:true});await password.fill('example-password');
 await expect(password).toHaveAttribute('type','password');await page.getByRole('button',{name:'Mostrar senha',exact:true}).click();
 await expect(password).toHaveAttribute('type','text');await page.getByRole('button',{name:'Ocultar senha',exact:true}).click();await expect(password).toHaveAttribute('type','password');
});

test('customer: history, reschedule, cancellation and logout',async({page})=>{
 await mockApi(page);
 let item={id:'fixture-1',date:'2030-01-01',time:'09:00',service:'Corte',status:'PENDENTE'};
 await page.route('**/appointment/mine**',async route=>{
  const req=route.request(),url=new URL(req.url()),method=req.method();
  if(method==='OPTIONS')return route.fulfill({status:204,headers:cors});
  if(method==='GET')return route.fulfill({status:200,headers:cors,json:[item]});
  if(url.pathname.endsWith('/reschedule'))item={...item,...req.postDataJSON()};
  if(url.pathname.endsWith('/cancel'))item={...item,status:'CANCELADO'};
  return route.fulfill({status:200,headers:cors,json:{success:true}});
 });
 await page.goto('/');await page.evaluate(t=>localStorage.setItem('token',t),token('CLIENTE'));
 await page.goto('/meus-agendamentos');await expect(page.getByRole('heading',{name:'Corte',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Remarcar'}).click();await page.getByLabel('Novo horário').fill('10:00');await page.getByRole('button',{name:'Confirmar',exact:true}).click();
 await expect(page.getByText('01/01/2030 · 10:00')).toBeVisible();
 await page.getByRole('button',{name:'Cancelar reserva'}).click();await page.getByRole('button',{name:'Confirmar',exact:true}).click();await expect(page.getByText('Cancelado',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Sair',exact:true}).click();await expect(page).toHaveURL(/\/signin$/);
});

test('catalog: displays configured service and team without invented prices',async({page})=>{
 await page.route('**/catalog/services',r=>r.fulfill({status:200,headers:cors,json:[{id:'s1',name:'Corte teste',priceCents:4500,durationMinutes:40}]}));
 await page.route('**/catalog/professionals',r=>r.fulfill({status:200,headers:cors,json:[{id:'p1',name:'Profissional teste'}]}));
 await page.goto('/catalogo');await expect(page.getByRole('heading',{name:'Corte teste'})).toBeVisible();
 await expect(page.getByText(/45,00/)).toBeVisible();await expect(page.getByText('40 minutos')).toBeVisible();
 await expect(page.getByRole('heading',{name:'Profissional teste'})).toBeVisible();await noOverflow(page);
});
test('admin catalog: customer cannot access management',async({page})=>{
 await mockApi(page);await seed(page);await page.goto('/admin/catalogo');await expect(page).toHaveURL(/\/signin$/);
});

test('booking hours: a 40-minute appointment must finish before closing',async({page})=>{
 await mockApi(page);await page.goto('/agendamento');
 await page.getByLabel('Data',{exact:true}).fill('2030-01-01');
 const time=page.getByLabel('Horário');
 await expect(time.locator('option[value="17:00"]')).toHaveCount(1);
 await expect(time.locator('option[value="17:40"]')).toHaveCount(0);
});
test('booking hours: malformed availability must not expose free slots',async({page})=>{
 await mockApi(page);
 await page.route('**/appointment/by-date/**',r=>r.fulfill({status:200,headers:cors,json:[{time:null}]}));
 await page.goto('/agendamento');await page.getByLabel('Data',{exact:true}).fill('2030-01-01');
 await expect(page.getByRole('main').getByRole('alert')).toContainText('Não foi possível consultar');
 await expect(page.getByLabel('Horário')).toBeDisabled();
});
