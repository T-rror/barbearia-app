const {test,expect}=require('@playwright/test');
const {randomUUID,randomInt}=require('node:crypto');
const API='https://barbearia-api-preview-mateus-projects-4fb9ed17.vercel.app';
const FRONT='https://barbearia-app-preview-mateus-projects-4fb9ed17.vercel.app';
const password='fixture-password-123';
test.skip(process.env.TEST_VERCEL_PREVIEW!=='1','Only runs against the explicitly isolated published preview.');
async function guard(page){await page.route('**/*',async route=>{const req=route.request();if(['POST','PATCH','PUT','DELETE'].includes(req.method())&&new URL(req.url()).origin!==API)return route.abort();return route.continue();});}
async function headers(page){return {Authorization:'Bearer '+await page.evaluate(()=>localStorage.getItem('token'))};}
async function futureFreeDate(request){
 for(let i=0;i<20;i++){const d=new Date();d.setUTCDate(d.getUTCDate()+randomInt(60,360));const date=d.toISOString().slice(0,10);
 const response=await request.get(API+'/appointment/by-date/'+date);expect(response.status()).toBe(200);const slots=await response.json();if(!slots.some(a=>['09:00','09:40'].includes(a.time)))return date;}
 throw Error('No isolated test date with two free slots');
}
test('published customer: signup, profile, booking, conflict, isolation, reschedule, cancel, logout and login',async({page,request})=>{
 await guard(page);const email='qa-'+randomUUID()+'@example.test',name='Cliente QA',phone='21999999999',date=await futureFreeDate(request);let auth=null;
 try{
 await page.goto('/signup');
 for(const [label,value] of [['Nome',name],['Telefone',phone],['E-mail',email],['Senha',password],['Confirmar senha',password]])await page.getByLabel(label,{exact:true}).fill(value);
 await page.getByRole('button',{name:'Criar Conta',exact:true}).click();await expect(page).toHaveURL(/\/agendamento$/);auth=await headers(page);
 const me=await request.get(API+'/auth/me',{headers:auth});expect(me.status()).toBe(200);expect(await me.json()).toMatchObject({name,email,phone,role:'CLIENTE'});expect(await me.json()).not.toHaveProperty('password');
 await page.getByLabel('Data',{exact:true}).fill(date);await expect(page.getByLabel('Horário').locator('option[value="09:00"]')).toHaveCount(1);await page.getByLabel('Horário').selectOption('09:00');
 const service=await page.getByLabel('Serviço').locator('option').nth(1).getAttribute('value');expect(service).toBeTruthy();await page.getByLabel('Serviço').selectOption(service);
 await page.getByRole('button',{name:'Agendar',exact:true}).click();await expect(page.getByRole('heading',{name:'Agendamento realizado!'})).toBeVisible();
 const list=await (await request.get(API+'/appointment/mine',{headers:auth})).json();const item=list.find(a=>String(a.date).startsWith(date)&&a.time==='09:00');expect(item).toBeTruthy();
 const otherEmail='qa-'+randomUUID()+'@example.test';expect((await request.post(API+'/auth/signup',{data:{name:'Outro QA',email:otherEmail,phone,password}})).status()).toBe(201);
 const otherLogin=await request.post(API+'/auth/signin',{data:{email:otherEmail,password}});const other={Authorization:'Bearer '+(await otherLogin.json()).accessToken};
 expect(await (await request.get(API+'/appointment/mine',{headers:other})).json()).toEqual([]);
 expect((await request.patch(API+'/appointment/mine/'+item.id+'/cancel',{headers:other,data:{}})).status()).toBe(404);
 expect((await request.post(API+'/appointment',{headers:other,data:{date,time:'09:00',service}})).status()).toBe(409);
 await page.getByRole('link',{name:'Meus agendamentos'}).click();await page.getByRole('button',{name:'Perfil',exact:true}).click();await expect(page.getByText(phone,{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Fidelidade',exact:true}).click();await expect(page.getByText('atendimentos concluídos',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Reservas',exact:true}).click();await page.getByRole('button',{name:'Remarcar',exact:true}).click();await page.getByLabel('Novo horário').fill('09:40');await page.getByRole('button',{name:'Confirmar',exact:true}).click();await expect(page.getByText('Reserva remarcada.')).toBeVisible();
 await page.reload();await expect(page.getByText(/09:40/)).toBeVisible();await page.getByRole('button',{name:'Cancelar reserva'}).click();await page.getByRole('button',{name:'Confirmar',exact:true}).click();await expect(page.getByText('Cancelado',{exact:true})).toBeVisible();
 expect((await (await request.get(API+'/appointment/mine',{headers:auth})).json()).find(a=>a.id===item.id).status).toBe('CANCELADO');
 await page.getByRole('button',{name:'Sair',exact:true}).click();await expect(page).toHaveURL(/\/signin$/);expect(await page.evaluate(()=>localStorage.getItem('token'))).toBeNull();
 await page.getByLabel('E-mail',{exact:true}).fill(email);await page.getByLabel('Senha',{exact:true}).fill('wrong-password');await page.getByRole('button',{name:'Entrar',exact:true}).click();await expect(page.getByRole('main').getByRole('alert')).toContainText('incorretos');
 await page.getByLabel('Senha',{exact:true}).fill(password);await page.getByRole('button',{name:'Entrar',exact:true}).click();await expect(page).toHaveURL(/\/agendamento$/);
 }finally{if(auth){const r=await request.get(API+'/appointment/mine',{headers:auth});if(r.ok())for(const item of await r.json())if(item.status==='PENDENTE'&&String(item.date).startsWith(date))await request.patch(API+'/appointment/mine/'+item.id+'/cancel',{headers:auth,data:{}});}}
});
test('published professional: correct entry, login, owner isolation, persistent brand, scoped catalog and honest booking gate',async({page,request})=>{
 await guard(page);const suffix=randomUUID().slice(0,12),email='qa-owner-'+suffix+'@example.test',slug='test-'+suffix;
 await page.goto('/');await page.getByRole('tab',{name:'Sou profissional'}).click();await page.getByRole('link',{name:'Entrar no painel'}).click();await expect(page.getByRole('button',{name:'Entrar no portal'})).toBeVisible();
 await page.getByRole('button',{name:'Criar conta',exact:true}).click();
 for(const [label,value] of [['Nome','Barbeiro QA'],['Telefone','21999999999'],['E-mail',email],['Senha',password],['Confirmar senha',password]])await page.getByLabel(label,{exact:true}).fill(value);
 await page.getByRole('button',{name:'Criar conta profissional'}).click();await expect(page).toHaveURL(/\/painel\/configuracao$/);
 await page.getByLabel('Nome da barbearia').fill('Barber QA '+suffix);await page.getByLabel('Endereço do link').fill(slug);await page.getByRole('button',{name:'Criar espaço'}).click();await expect(page.getByText('RASCUNHO',{exact:true})).toBeVisible();
 const auth=await headers(page);expect((await request.get(API+'/catalog/admin/services',{headers:auth})).status()).toBe(403);expect((await request.get(API+'/appointment',{headers:auth})).status()).toBe(403);
 await expect(page.getByRole('region',{name:'Catálogo do estabelecimento'})).toBeVisible();await expect(page.getByText('Agenda do estabelecimento em preparação.')).toBeVisible();
 await page.getByLabel('Slogan',{exact:true}).fill('Slogan QA');await page.getByRole('button',{name:'Salvar identidade'}).click();await expect(page.getByText('Identidade salva no seu espaço.')).toBeVisible();
 const service='Corte QA '+suffix,professional='Profissional QA '+suffix;
 await page.getByLabel('Nome do serviço',{exact:true}).fill(service);await page.getByLabel('Preço (R$)').fill('50');await page.getByLabel('Duração (minutos)').fill('40');await page.getByRole('button',{name:'Cadastrar serviço'}).click();await expect(page.getByRole('heading',{name:service})).toBeVisible();
 await page.getByLabel('Nome do profissional').fill(professional);await page.getByRole('button',{name:'Cadastrar profissional'}).click();await expect(page.getByRole('heading',{name:professional})).toBeVisible();
 const list=await (await request.get(API+'/workspaces/mine',{headers:auth})).json();const workspace=list.find(w=>w.slug===slug);expect(workspace.brand.tag).toBe('Slogan QA');
 const scoped=await (await request.get(API+'/workspaces/'+workspace.id+'/catalog',{headers:auth})).json();expect(scoped.services.some(s=>s.name===service)).toBe(true);
 const otherEmail='qa-other-'+suffix+'@example.test';expect((await request.post(API+'/auth/signup',{data:{name:'Outro QA',email:otherEmail,phone:'21999999999',password}})).status()).toBe(201);const otherLogin=await request.post(API+'/auth/signin',{data:{email:otherEmail,password}});const other={Authorization:'Bearer '+(await otherLogin.json()).accessToken};
 expect((await request.get(API+'/workspaces/'+workspace.id+'/catalog',{headers:other})).status()).toBe(404);expect((await request.patch(API+'/workspaces/'+workspace.id+'/catalog/services/'+scoped.services[0].id,{headers:other,data:{active:false}})).status()).toBe(404);
 expect((await request.patch(API+'/workspaces/'+workspace.id+'/brand',{headers:other,data:workspace.brand})).status()).toBe(404);
 expect((await (await request.get(API+'/catalog/services')).json()).some(s=>s.name===service)).toBe(false);
 await page.getByRole('button',{name:'Publicar perfil'}).click();await page.getByRole('link',{name:'Ver perfil público'}).click();await expect(page.getByRole('heading',{name:'Barber QA '+suffix,exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Agendar horário'})).toHaveCount(0);await expect(page.getByText('Slogan QA',{exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:service})).toBeVisible();await expect(page.getByText(professional,{exact:true})).toBeVisible();
 await page.goto('/painel/configuracao');await page.getByRole('button',{name:'Sair',exact:true}).click();await expect(page).toHaveURL(/\/comece$/);
 await page.getByRole('button',{name:'Já tenho conta'}).click();await page.getByLabel('E-mail').fill(email);await page.getByLabel('Senha',{exact:true}).fill(password);await page.getByRole('button',{name:'Entrar no portal'}).click();await expect(page.getByRole('heading',{name:'Barber QA '+suffix,exact:true})).toBeVisible();
});
test('published API: invalid password types, minimum length and duplicate signup',async({request})=>{
 const email='qa-'+randomUUID()+'@example.test',payload={name:'QA',email,phone:'21999999999'};
 expect((await request.post(API+'/auth/signin',{data:{email,password:12345678}})).status()).toBe(400);
 expect((await request.post(API+'/auth/signup',{data:{...payload,password:'short'}})).status()).toBe(400);
 expect((await request.post(API+'/auth/signup',{data:{...payload,password:'a'.repeat(73)}})).status()).toBe(400);
 const first=await request.post(API+'/auth/signup',{data:{...payload,password}});expect(first.status()).toBe(201);
 expect((await request.post(API+'/auth/signup',{data:{...payload,password}})).status()).toBe(409);
});
