const {test,expect}=require('@playwright/test');
const crypto=require('node:crypto');
const LIVE=process.env.TEST_VERCEL_PREVIEW==='1';
const API=LIVE?'https://barbearia-api-preview-mateus-projects-4fb9ed17.vercel.app':'http://localhost:3001';
const FRONT=LIVE?'https://barbearia-app-preview-mateus-projects-4fb9ed17.vercel.app':'http://127.0.0.1:3000';
test('real API: create account, workspace, duplicate slug, publish, isolation and logout',async({page,request})=>{
 if(LIVE)await page.route('**/*',async route=>{
   const req=route.request();
   if(['POST','PATCH','PUT','DELETE'].includes(req.method())&&new URL(req.url()).origin!==API)return route.abort();
   return route.continue();
 });
 const suffix=crypto.randomUUID().slice(0,12),slug='test-'+suffix,email=slug+'@example.test',password='fixture-password-123';
 await page.goto('/comece');
 for(const [label,value] of [['Nome','Barbeiro Teste'],['Telefone','21999999999'],['E-mail',email],['Senha',password],['Confirmar senha',password]])await page.getByLabel(label,{exact:true}).fill(value);
 await page.getByRole('button',{name:'Criar conta profissional',exact:true}).click();
 await expect(page).toHaveURL(/\/painel\/configuracao$/);
 await page.getByLabel('Nome da barbearia',{exact:true}).fill('Barbearia '+suffix);
 await page.getByLabel('Endereço do link',{exact:true}).fill(slug);
 await page.getByRole('button',{name:'Criar espaço',exact:true}).click();
 await expect(page.getByText('RASCUNHO',{exact:true})).toBeVisible();
 expect((await request.get(API+'/public/barbershops/'+slug)).status()).toBe(404);
 const ownerToken=await page.evaluate(()=>localStorage.getItem('token'));
 expect((await request.post(API+'/workspaces',{headers:{Authorization:'Bearer '+ownerToken},data:{name:'Outro nome',slug}})).status()).toBe(409);
 await page.getByRole('button',{name:'Publicar perfil',exact:true}).click();
 await expect(page.getByRole('link',{name:'Ver perfil público',exact:true})).toBeVisible();
 const pub=await request.get(API+'/public/barbershops/'+slug);
 expect(pub.status()).toBe(200);
 expect(await pub.json()).toEqual({name:'Barbearia '+suffix,slug,timezone:'America/Sao_Paulo',bookingEnabled:false});
 const results=await request.get(API+'/public/barbershops',{params:{q:slug}});
 expect(results.status()).toBe(200);expect(await results.json()).toEqual([{name:'Barbearia '+suffix,slug,bookingEnabled:false}]);
 await page.goto('/catalogo');await page.getByLabel('Nome ou endereço da barbearia').fill(slug);
 await page.getByRole('button',{name:'Pesquisar',exact:true}).click();
 const profileLink=page.getByRole('link',{name:'Ver perfil de Barbearia '+suffix,exact:true});
 await expect(profileLink).toBeVisible();await expect(page.getByRole('link',{name:'Consultar horários'})).toHaveCount(0);
 await profileLink.click();await expect(page.getByRole('heading',{name:'Barbearia '+suffix,exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Agendar horário'})).toHaveCount(0);
 await page.goto('/painel/configuracao');
 const token=await page.evaluate(()=>localStorage.getItem('token'));
 const headers={Authorization:'Bearer '+token};
 const me=await request.get(API+'/auth/me',{headers});expect((await me.json()).role).toBe('CLIENTE');
 const list=await request.get(API+'/workspaces/mine',{headers});const workspace=(await list.json())[0];
 const otherEmail='other-'+email;
 expect((await request.post(API+'/auth/signup',{data:{name:'Outro Cliente',email:otherEmail,phone:'21999999999',password}})).status()).toBe(201);
 const login=await request.post(API+'/auth/signin',{data:{email:otherEmail,password}});
 const other={Authorization:'Bearer '+(await login.json()).accessToken};
 expect(await (await request.get(API+'/workspaces/mine',{headers:other})).json()).toEqual([]);
 expect((await request.patch(API+'/workspaces/'+workspace.id+'/publish',{headers:other})).status()).toBe(404);
 await page.getByRole('link',{name:'Ver perfil público',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Barbearia '+suffix,exact:true})).toBeVisible();
 await page.goto('/painel/configuracao');await page.getByRole('button',{name:'Sair',exact:true}).click();
 await expect(page).toHaveURL(/\/comece$/);expect(await page.evaluate(()=>localStorage.getItem('token'))).toBeNull();
});

test('real API: CORS accepts configured origin only, unauthenticated access rejected',async({request})=>{
 const origin=FRONT;
 const preflight=await request.fetch(API+'/workspaces',{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'authorization,content-type'}});
 expect(preflight.status()).toBe(204);
 expect(preflight.headers()['access-control-allow-origin']).toBe(origin);
 const denied=await request.fetch(API+'/workspaces',{method:'OPTIONS',headers:{Origin:'https://untrusted.example','Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'authorization,content-type'}});
 expect(denied.headers()['access-control-allow-origin']).toBeUndefined();
 expect((await request.get(API+'/workspaces/mine')).status()).toBe(401);
 expect((await request.post(API+'/workspaces',{data:{name:'Invalid',slug:'valid-slug'}})).status()).toBe(401);
 expect((await request.get(API+'/workspaces/mine',{headers:{Authorization:'Bearer invalid'}})).status()).toBe(401);
});

test('tenant catalog and brand: separate workspaces, scoped edits, public active fields only',async({request})=>{
 const suffix=crypto.randomUUID().slice(0,12),password='fixture-password-123';
 async function account(label){const email=label+'-'+suffix+'@example.test';expect((await request.post(API+'/auth/signup',{data:{name:label,email,phone:'21999999999',password}})).status()).toBe(201);const login=await request.post(API+'/auth/signin',{data:{email,password}});expect(login.status()).toBe(201);return {Authorization:'Bearer '+(await login.json()).accessToken};}
 const a=await account('owner-a'),b=await account('owner-b');
 async function space(headers,label){const r=await request.post(API+'/workspaces',{headers,data:{name:label,slug:'test-'+label+'-'+suffix}});expect(r.status()).toBe(201);return await r.json();}
 const wa=await space(a,'alpha'),wb=await space(b,'beta'),root=API+'/workspaces/';
 const service=await request.post(root+wa.id+'/catalog/services',{headers:a,data:{name:'Corte '+suffix,priceCents:5000,durationMinutes:40}});expect(service.status()).toBe(201);const item=await service.json();
 const prof=await request.post(root+wa.id+'/catalog/professionals',{headers:a,data:{name:'Equipe '+suffix}});expect(prof.status()).toBe(201);
 const brand={id:'urban',name:'Alpha '+suffix,tag:'QA',accent:'#234e39',photo:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j2xkAAAAASUVORK5CYII=',font:'sans-serif',layout:'compact'};
 expect((await request.patch(root+wa.id+'/brand',{headers:a,data:brand})).status()).toBe(200);
 expect((await request.patch(root+wa.id+'/brand',{headers:b,data:brand})).status()).toBe(404);
 expect((await request.patch(root+wa.id+'/brand',{headers:a,data:{...brand,photo:'https://example.invalid/unsafe'}})).status()).toBe(400);
 expect((await request.get(root+wa.id+'/catalog',{headers:b})).status()).toBe(404);
 expect((await request.patch(root+wb.id+'/catalog/services/'+item.id,{headers:b,data:{active:false}})).status()).toBe(404);
 expect((await request.post(root+wa.id+'/catalog/services',{headers:b,data:{name:'No',priceCents:0,durationMinutes:40}})).status()).toBe(404);
 expect(await (await request.get(root+wb.id+'/catalog',{headers:b})).json()).toEqual({services:[],professionals:[]});
 expect((await request.get(API+'/public/barbershops/'+wa.slug)).status()).toBe(404);
 expect((await request.patch(root+wa.id+'/publish',{headers:a})).status()).toBe(200);
 const profile=await (await request.get(API+'/public/barbershops/'+wa.slug)).json();
 expect(profile).toMatchObject({name:brand.name,slug:wa.slug,bookingEnabled:false,brand,services:[{id:item.id,name:item.name,priceCents:5000,durationMinutes:40}]});
 expect(profile).not.toHaveProperty('memberships');expect(profile.services[0]).not.toHaveProperty('workspaceId');
 expect((await (await request.get(API+'/catalog/services')).json()).some(s=>s.id===item.id)).toBe(false);
 expect((await request.patch(root+wa.id+'/catalog/services/'+item.id,{headers:a,data:{active:false}})).status()).toBe(200);
 expect((await (await request.get(API+'/public/barbershops/'+wa.slug)).json()).services??[]).toEqual([]);
});

test('owner switches two authorized spaces; third tenant stays isolated and public brand differs',async({page,request})=>{
 const suffix=crypto.randomUUID().slice(0,8),password='fixture-password-123';
 if(LIVE)await page.route('**/*',async route=>{const req=route.request();if(['POST','PATCH','PUT','DELETE'].includes(req.method())&&new URL(req.url()).origin!==API)return route.abort();return route.continue();});
 async function account(label){const email=label+'-'+suffix+'@example.test';expect((await request.post(API+'/auth/signup',{data:{name:label,email,phone:'21999999999',password}})).status()).toBe(201);const login=await request.post(API+'/auth/signin',{data:{email,password}});expect(login.status()).toBe(201);return {Authorization:'Bearer '+(await login.json()).accessToken};}
 const owner=await account('qa-owner'),other=await account('qa-other'),root=API+'/workspaces/';
 async function space(headers,label,accent,layout,photo,font){const name=label+' '+suffix,slug='test-'+label.toLowerCase()+'-'+suffix;const r=await request.post(API+'/workspaces',{headers,data:{name,slug}});expect(r.status()).toBe(201);const w=await r.json();
 const brand={id:'urban',name,tag:'Marca '+label,accent,layout,photo,font};expect((await request.patch(root+w.id+'/brand',{headers,data:brand})).status()).toBe(200);
 expect((await request.post(root+w.id+'/catalog/services',{headers,data:{name:'Corte '+label,priceCents:5000,durationMinutes:40}})).status()).toBe(201);
 expect((await request.patch(root+w.id+'/publish',{headers})).status()).toBe(200);return {...w,brand};}
 const a=await space(owner,'Alfa','#ffffff','compact','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j2xkAAAAASUVORK5CYII=','sans-serif'),b=await space(owner,'Beta','#000000','rounded','','Georgia, serif'),c=await space(other,'Gama','#234e39','editorial','','Georgia, serif');
 await page.goto('/comece?modo=entrar');await page.getByLabel('E-mail').fill('qa-owner-'+suffix+'@example.test');await page.getByLabel('Senha',{exact:true}).fill(password);await page.getByRole('button',{name:'Entrar no portal'}).click();
 const select=page.getByLabel('Estabelecimento ativo');await expect(select).toBeVisible();await expect(select.locator('option')).toHaveCount(2);
 for(const w of [a,b,a]){await select.selectOption(w.id);await expect(page.getByRole('heading',{name:w.name,exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'Corte '+w.name.split(' ')[0],exact:true})).toBeVisible();await expect(page.getByLabel('Slogan',{exact:true})).toHaveValue(w.brand.tag);}
 expect((await request.get(root+c.id+'/catalog',{headers:owner})).status()).toBe(404);
 for(const w of [a,b,c]){await page.goto('/b/'+w.slug);await expect(page.getByRole('heading',{name:w.name,exact:true})).toBeVisible();await expect(page.locator('main.tenant-public')).toHaveAttribute('data-layout',w.brand.layout);await expect(page.getByText(w.brand.tag,{exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'Corte '+w.name.split(' ')[0],exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Agendar horário'})).toHaveCount(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();}
 await page.goto('/painel/configuracao');await page.getByLabel('Estabelecimento ativo').selectOption(a.id);await page.getByRole('button',{name:'Adicionar estabelecimento'}).click();await page.getByLabel('Nome da barbearia').fill('Delta '+suffix);await page.getByLabel('Endereço do link').fill('test-delta-'+suffix);await page.getByRole('button',{name:'Criar espaço',exact:true}).click();await expect(page.getByRole('heading',{name:'Delta '+suffix,exact:true})).toBeVisible();await expect(page.getByLabel('Estabelecimento ativo').locator('option')).toHaveCount(3);
});

 test('SaaS: neutral auth, disabled catalog CTA and no direct legacy or tenant booking',async({page,request})=>{
   for(const path of ['/signin','/signup']){
     await page.goto(path);
     await expect(page.locator('.experience-logo')).toHaveText('Studio');
     await expect(page).toHaveTitle(/Studio/);
   }
   await page.goto('/catalogo');
   await expect(page.getByText('A disponibilidade de reservas depende de cada estabelecimento.',{exact:true})).toBeVisible();
   await expect(page.getByRole('link',{name:'Consultar horários'})).toHaveCount(0);
   for(const path of ['/agendamento','/agendamento?workspace=unknown']){
     await page.goto(path);
     await expect(page.getByRole('heading',{name:'Agendamentos indisponíveis'})).toBeVisible();
     await expect(page.locator('form')).toHaveCount(0);
   }
   expect((await request.get(API+'/appointment/check',{params:{date:'2034-02-02',time:'09:00'}})).status()).toBe(403);
 });

 test('owner uploads own cover and logo, preview matches published profile and reload',async({page,request,browser})=>{
 const suffix=crypto.randomUUID().slice(0,10),email='brand-'+suffix+'@example.test',password='fixture-password-123',name='Marca '+suffix,slug='test-brand-'+suffix;
 if(LIVE)await page.route('**/*',async route=>{const req=route.request();if(['POST','PATCH','PUT','DELETE'].includes(req.method())&&new URL(req.url()).origin!==API)return route.abort();return route.continue();});
 await request.post(API+'/auth/signup',{data:{name,email,phone:'21999999999',password}});
 const auth={Authorization:'Bearer '+(await (await request.post(API+'/auth/signin',{data:{email,password}})).json()).accessToken};
 const w=await (await request.post(API+'/workspaces',{headers:auth,data:{name,slug}})).json();
 await request.post(API+'/workspaces/'+w.id+'/catalog/services',{headers:auth,data:{name:'Corte próprio',priceCents:4500,durationMinutes:30}});
 await page.goto('/comece?modo=entrar');await page.getByLabel('E-mail').fill(email);await page.getByLabel('Senha',{exact:true}).fill(password);await page.getByRole('button',{name:'Entrar no portal'}).click();
 const preview=page.getByTestId('tenant-customer-view');await expect(preview).toBeVisible();
 const fixture=Buffer.from('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j2xkAAAAASUVORK5CYII='.split(',')[1],'base64');
 await page.getByLabel('Capa da barbearia').setInputFiles({name:'capa.png',mimeType:'image/png',buffer:fixture});
 await expect(preview.getByAltText('Capa da barbearia')).toBeVisible();
 await page.getByLabel('Logotipo da barbearia').setInputFiles({name:'logo.png',mimeType:'image/png',buffer:fixture});
 await expect(preview.getByAltText('Logotipo')).toBeVisible();
 await page.getByLabel('Fotos da galeria').setInputFiles({name:'trabalho.png',mimeType:'image/png',buffer:fixture});
 await expect(preview.getByAltText('Corte da barbearia 1')).toBeVisible();
 await page.getByRole('button',{name:'Excluir foto 1'}).click();await expect(preview.getByAltText('Corte da barbearia 1')).toHaveCount(0);
 await page.getByLabel('Fotos da galeria').setInputFiles({name:'trabalho.png',mimeType:'image/png',buffer:fixture});
 await expect(preview.getByAltText('Corte da barbearia 1')).toBeVisible();
 await page.getByLabel('Slogan').fill('Identidade exclusiva');
 const cover=await preview.getByAltText('Capa da barbearia').getAttribute('src'),logo=await preview.getByAltText('Logotipo').getAttribute('src');
 await page.getByRole('button',{name:'Salvar identidade'}).click();await expect(page.getByText('Identidade salva no seu espaço.')).toBeVisible();
 await page.reload();await expect(preview.getByAltText('Capa da barbearia')).toHaveAttribute('src',cover);await expect(preview.getByAltText('Logotipo')).toHaveAttribute('src',logo);await expect(preview.getByAltText('Corte da barbearia 1')).toBeVisible();
 await expect(preview.getByText('Corte próprio',{exact:true})).toBeVisible();await expect(preview.getByText('Corte + barba',{exact:true})).toHaveCount(0);
 const theme=await preview.evaluate(el=>getComputedStyle(el).backgroundColor);
 await page.getByRole('button',{name:'Publicar perfil'}).click();await expect(page.getByRole('link',{name:'Ver perfil público'})).toBeVisible();
 const ctx=await browser.newContext();try{const client=await ctx.newPage();await client.goto(FRONT+'/b/'+slug);const pub=client.getByTestId('tenant-customer-view');await expect(pub.getByAltText('Capa da barbearia')).toHaveAttribute('src',cover);await expect(pub.getByAltText('Logotipo')).toHaveAttribute('src',logo);await expect(pub.getByAltText('Corte da barbearia 1')).toBeVisible();
 expect(await pub.evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(theme);await expect(pub.getByText('Identidade exclusiva',{exact:true})).toBeVisible();await expect(pub.getByRole('heading',{name:'Corte próprio'})).toBeVisible();await expect(pub.getByText('Agendamentos ainda não habilitados neste estabelecimento.')).toBeVisible();await expect(pub.getByRole('button',{name:'Agendar horário'})).toHaveCount(0);
 }finally{await ctx.close();}
 const catalog=page.getByRole('region',{name:'Catálogo do estabelecimento'});
 await catalog.getByRole('button',{name:'Editar Corte próprio'}).click();
 await catalog.getByLabel('Nome do serviço').fill('Corte atualizado');
 await catalog.getByRole('button',{name:'Salvar serviço'}).click();
 await expect(preview.getByText('Corte atualizado',{exact:true})).toBeVisible();
 await catalog.getByRole('button',{name:'Excluir Corte atualizado'}).click();
 await catalog.getByRole('button',{name:'Confirmar exclusão'}).click();
 await expect(catalog.getByText('Serviço excluído do catálogo.')).toBeVisible();
 await expect(preview.getByText('Corte atualizado',{exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'Excluir foto 1'}).click();
 await page.getByRole('button',{name:'Salvar identidade'}).click();
 await expect(page.getByText('Identidade salva no seu espaço.')).toBeVisible();
 await page.reload();await expect(preview.getByAltText('Corte da barbearia 1')).toHaveCount(0);
 });

 test('isolated pilot: owner recognized, customer books and sees own reservation',async({page,request})=>{
 test.skip(LIVE,'Isolated database only; do not reserve real pilot slots from CI.');
 const suffix=crypto.randomUUID().slice(0,12),ownerEmail='owner-'+suffix+'@example.test',customerEmail='client-'+suffix+'@example.test',password='fixture-password-123',slug='test-pilot-'+suffix;
 async function signup(email){await request.post(API+'/auth/signup',{data:{name:'Fixture',email,phone:'21999999999',password}});return {Authorization:'Bearer '+(await (await request.post(API+'/auth/signin',{data:{email,password}})).json()).accessToken};}
 const owner=await signup(ownerEmail);await signup(customerEmail);
 const w=await (await request.post(API+'/workspaces',{headers:owner,data:{name:'Piloto '+suffix,slug}})).json();
 await request.post(API+'/workspaces/'+w.id+'/catalog/services',{headers:owner,data:{name:'Corte piloto',priceCents:3000,durationMinutes:30}});
 await request.post(API+'/workspaces/'+w.id+'/catalog/professionals',{headers:owner,data:{name:'Barbeiro piloto'}});
 await request.patch(API+'/workspaces/'+w.id+'/publish',{headers:owner});
 expect((await request.patch(API+'/workspaces/'+w.id+'/booking-settings',{headers:owner,data:{enabled:true,open:540,close:1080,days:[0,1,2,3,4,5,6]}})).status()).toBe(200);
 await page.goto('/signin');await page.getByLabel('E-mail').fill(ownerEmail);await page.getByLabel('Senha',{exact:true}).fill(password);await page.getByRole('button',{name:'Entrar',exact:true}).click();await expect(page).toHaveURL(/\/painel\/configuracao$/);
 await page.goto('/meus-agendamentos');await expect(page.getByText('Proprietário(a) de estabelecimento',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Sair da conta'}).click();
 await page.goto('/b/'+slug);await page.getByRole('button',{name:'Agendar horário',exact:true}).click();
 const date=new Date(Date.now()+3*86400000).toISOString().slice(0,10);await page.getByLabel('Data',{exact:true}).fill(date);await page.getByRole('button',{name:'09:00',exact:true}).click();await page.getByRole('button',{name:'Confirmar agendamento'}).click();
 await expect(page).toHaveURL(/\/signin\?retomar=1$/);await page.getByLabel('E-mail').fill(customerEmail);await page.getByLabel('Senha',{exact:true}).fill(password);await page.getByRole('button',{name:'Entrar',exact:true}).click();
 await expect(page).toHaveURL(new RegExp('/b/'+slug+'/agendar$'));await expect(page.getByRole('button',{name:'09:00',exact:true})).toHaveAttribute('aria-pressed','true');await page.getByRole('button',{name:'Confirmar agendamento'}).click();await expect(page.getByRole('heading',{name:'Agendamento realizado!'})).toBeVisible();
 await page.getByRole('link',{name:'Minhas reservas'}).click();await page.getByRole('button',{name:'Reservas',exact:true}).click();await expect(page.getByText('Piloto '+suffix+' · Corte piloto')).toBeVisible();
 await page.getByRole('button',{name:'Remarcar',exact:true}).click();await page.getByLabel('Nova data').fill(date);await page.getByLabel('Novo horário').selectOption('10:00');await page.getByRole('button',{name:'Confirmar remarcação'}).click();await expect(page.getByText('Reserva remarcada.',{exact:true})).toBeVisible();
 const bookings=await (await request.get(API+'/workspaces/'+w.id+'/bookings',{headers:owner})).json();expect(bookings).toHaveLength(1);expect(new Date(bookings[0].startAt).toISOString()).toBe(date+'T13:00:00.000Z');
 });

 test('owner dashboard uses real scoped cash and persists expenses on reload',async({page,request})=>{
 test.skip(LIVE,'Cash mutations only against isolated PostgreSQL.');
 const suffix=crypto.randomUUID().slice(0,12),email='ops-'+suffix+'@example.test',password='fixture-password-123';
 await request.post(API+'/auth/signup',{data:{name:'Owner QA',email,phone:'21999999999',password}});
 const owner={Authorization:'Bearer '+(await (await request.post(API+'/auth/signin',{data:{email,password}})).json()).accessToken};
 const a=await (await request.post(API+'/workspaces',{headers:owner,data:{name:'Alfa '+suffix,slug:'alpha-'+suffix}})).json(),b=await (await request.post(API+'/workspaces',{headers:owner,data:{name:'Beta '+suffix,slug:'beta-'+suffix}})).json();
 await page.goto('/comece?modo=entrar');await page.getByLabel('E-mail').fill(email);await page.getByLabel('Senha',{exact:true}).fill(password);await page.getByRole('button',{name:'Entrar no portal'}).click();
 await expect(page).toHaveURL(/\/painel\/configuracao$/);await page.goto('/admin?workspace='+a.id);await expect(page.getByLabel('Estabelecimento ativo')).toHaveValue(a.id);await expect(page.getByRole('heading',{name:a.name,exact:true})).toBeVisible();await page.getByRole('button',{name:'Financeiro',exact:true}).click();
 await page.getByLabel('Descrição',{exact:true}).fill('Material QA');await page.getByLabel('Valor (R$)',{exact:true}).fill('12,50');await page.getByRole('button',{name:'Registrar despesa',exact:true}).click();
 await expect(page.getByText('Operação registrada.',{exact:true})).toBeVisible();await expect(page.getByText('Material QA ·',{exact:false})).toBeVisible();
 await page.reload();await page.getByRole('button',{name:'Financeiro',exact:true}).click();await expect(page.getByText('Material QA ·',{exact:false})).toBeVisible();
 await page.getByLabel('Estabelecimento ativo').selectOption(b.id);await page.getByRole('button',{name:'Financeiro',exact:true}).click();await expect(page.getByText('Nenhuma movimentação registrada.',{exact:true})).toBeVisible();await expect(page.getByText('Material QA ·',{exact:false})).toHaveCount(0);
 await page.getByLabel('Estabelecimento ativo').selectOption(a.id);await page.getByRole('button',{name:'Financeiro',exact:true}).click();await expect(page.getByText('Material QA ·',{exact:false})).toBeVisible();
 await page.getByRole('button',{name:'Estornar registro'}).click();await page.getByLabel('Motivo do ajuste').fill('Teste de ajuste');page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Confirmar ajuste'}).click();await expect(page.getByText('Estornado',{exact:true})).toBeVisible();await expect(page.getByText('Teste de ajuste ·',{exact:false})).toBeVisible();
 const day=new Date(Date.now()-3*3600000).toISOString().slice(0,10);const result=await request.get(API+'/workspaces/'+a.id+'/operations',{headers:owner,params:{from:day,to:day}});expect((await result.json()).cash.netCents).toBe(0);
 });


test('customer journey across three independent barbershops: profiles, bookings, reschedule, cancel, session and authorization',async({page,request})=>{
 test.skip(LIVE,'Writes only to ephemeral PostgreSQL, never to a real pilot.');
 const suffix=crypto.randomUUID().slice(0,10),password='fixture-password-123',date=new Date(Date.now()+3*86400000).toISOString().slice(0,10),root=API+'/workspaces/';
 async function account(label){const email=label+'-'+suffix+'@example.test';expect((await request.post(API+'/auth/signup',{data:{name:label,email,phone:'21999999999',password}})).status()).toBe(201);const login=await request.post(API+'/auth/signin',{data:{email,password}});expect(login.status()).toBe(201);return {email,headers:{Authorization:'Bearer '+(await login.json()).accessToken}};}
 async function space(label,price){const owner=await account('owner-'+label),name='QA '+label+' '+suffix,slug='test-'+label.toLowerCase()+'-'+suffix;const r=await request.post(API+'/workspaces',{headers:owner.headers,data:{name,slug}});expect(r.status()).toBe(201);const w=await r.json();const service='Corte '+label+' '+suffix,professional='Barbeiro '+label+' '+suffix;
 const s=await request.post(root+w.id+'/catalog/services',{headers:owner.headers,data:{name:service,priceCents:price,durationMinutes:30}});expect(s.status()).toBe(201);const p=await request.post(root+w.id+'/catalog/professionals',{headers:owner.headers,data:{name:professional}});expect(p.status()).toBe(201);expect((await request.patch(root+w.id+'/publish',{headers:owner.headers})).status()).toBe(200);expect((await request.patch(root+w.id+'/booking-settings',{headers:owner.headers,data:{enabled:true,open:540,close:1080,days:[0,1,2,3,4,5,6]}})).status()).toBe(200);return {...w,owner,service,professional,s:(await s.json()).id,p:(await p.json()).id,price};}
 const [alpha,beta,gamma]=await Promise.all([space('Alfa',3000),space('Beta',5500),space('Gama',8000)]);const customer=await account('customer-one'),other=await account('customer-two');const spaces=[alpha,beta,gamma];
 async function book(w,signin){await page.goto('/b/'+w.slug);await expect(page.getByRole('heading',{name:w.name,exact:true})).toBeVisible();for(const other of spaces.filter(x=>x.id!==w.id)){await expect(page.getByRole('heading',{name:other.service,exact:true})).toHaveCount(0);await expect(page.getByText(other.professional,{exact:true})).toHaveCount(0);}await page.getByRole('button',{name:'Agendar horário',exact:true}).click();await expect(page.getByLabel('Serviço')).toHaveValue(w.s);await expect(page.getByLabel('Profissional')).toHaveValue(w.p);await page.getByLabel('Data',{exact:true}).fill(date);await page.getByRole('button',{name:'09:00',exact:true}).click();await page.getByRole('button',{name:'Confirmar agendamento'}).click();if(signin){await expect(page).toHaveURL(/\/signin\?retomar=1$/);await page.getByLabel('E-mail').fill(customer.email);await page.getByLabel('Senha',{exact:true}).fill(password);await page.getByRole('button',{name:'Entrar',exact:true}).click();await expect(page).toHaveURL(new RegExp('/b/'+w.slug+'/agendar$'));await expect(page.getByRole('button',{name:'09:00',exact:true})).toHaveAttribute('aria-pressed','true');await page.getByRole('button',{name:'Confirmar agendamento'}).click();}await expect(page.getByRole('heading',{name:'Agendamento realizado!'})).toBeVisible();await expect(page.getByText(w.service+' · '+w.professional,{exact:true})).toBeVisible();}
 await book(alpha,true);await book(beta,false);await book(gamma,false);
 const dto={serviceId:beta.s,professionalId:beta.p,date,time:'10:00'};expect((await request.post(API+'/public/barbershops/'+alpha.slug+'/bookings',{headers:other.headers,data:dto})).status()).toBe(404);expect((await request.post(API+'/public/barbershops/'+beta.slug+'/bookings',{headers:other.headers,data:dto})).status()).toBe(201);
 const mine=async headers=>{const r=await request.get(API+'/bookings/mine',{headers});expect(r.status()).toBe(200);return r.json();};const own=await mine(customer.headers);expect(own).toHaveLength(3);expect(own.map(x=>x.workspace.slug).sort()).toEqual(spaces.map(x=>x.slug).sort());const foreign=(await mine(other.headers))[0];expect((await request.patch(API+'/bookings/mine/'+foreign.id+'/cancel',{headers:customer.headers})).status()).toBe(404);expect((await request.patch(API+'/bookings/mine/'+foreign.id+'/reschedule',{headers:customer.headers,data:{date,time:'11:00'}})).status()).toBe(404);
 await page.getByRole('link',{name:'Minhas reservas'}).click();await page.getByRole('button',{name:'Reservas',exact:true}).click();const card=w=>page.getByRole('article').filter({has:page.getByRole('heading',{name:w.name+' · '+w.service,exact:true})});for(const w of spaces)await expect(card(w)).toHaveCount(1);await expect(page.getByRole('article')).toHaveCount(3);
 await card(alpha).getByRole('button',{name:'Remarcar',exact:true}).click();await card(alpha).getByLabel('Nova data').fill(date);await card(alpha).getByLabel('Novo horário').selectOption('11:00');await card(alpha).getByRole('button',{name:'Confirmar remarcação'}).click();await expect(page.getByText('Reserva remarcada.',{exact:true})).toBeVisible();await page.once('dialog',d=>d.accept());await card(beta).getByRole('button',{name:'Cancelar reserva',exact:true}).click();await expect(card(beta).getByText('Cancelado',{exact:true})).toBeVisible();await expect(card(gamma).getByText('Agendado',{exact:true})).toBeVisible();
 const after=await mine(customer.headers);expect(after.find(x=>x.workspace.slug===alpha.slug).startAt).toBe(date+'T14:00:00.000Z');expect(after.find(x=>x.workspace.slug===beta.slug).status).toBe('CANCELADO');expect(after.find(x=>x.workspace.slug===gamma.slug).startAt).toBe(date+'T12:00:00.000Z');expect((await mine(other.headers))[0].status).toBe('PENDENTE');
 for(const w of spaces){const rows=await request.get(root+w.id+'/bookings',{headers:w.owner.headers});expect(rows.status()).toBe(200);expect((await rows.json()).map(x=>x.id).sort()).toEqual([...after.filter(x=>x.workspace.slug===w.slug).map(x=>x.id),...(w.id===beta.id?[foreign.id]:[])].sort());expect((await request.get(root+w.id+'/bookings',{headers:customer.headers})).status()).toBe(404);const wrong=spaces.find(x=>x.id!==w.id);expect((await request.get(root+w.id+'/bookings',{headers:wrong.owner.headers})).status()).toBe(404);}
 await page.getByRole('button',{name:'Perfil',exact:true}).click();await page.getByRole('button',{name:'Sair da conta'}).click();await expect(page).toHaveURL(/\/signin$/);await page.getByLabel('E-mail').fill(other.email);await page.getByLabel('Senha',{exact:true}).fill(password);await page.getByRole('button',{name:'Entrar',exact:true}).click();await expect(page).toHaveURL(/\/meus-agendamentos$/);await page.getByRole('button',{name:'Reservas',exact:true}).click();await expect(card(beta)).toHaveCount(1);await expect(card(alpha)).toHaveCount(0);await expect(card(gamma)).toHaveCount(0);await expect(page.getByRole('article')).toHaveCount(1);
});


test('isolated account password change revokes session and allows new login',async({page,request})=>{
 test.skip(LIVE,'Disposable fixture only; do not change passwords on the published pilot.');
 const email='security-'+crypto.randomUUID()+'@example.test',password='fixture-old-password',next='fixture-new-password';
 expect((await request.post(API+'/auth/signup',{data:{name:'Fixture account',email,phone:'21999999999',password}})).status()).toBe(201);
 await page.goto('/signin');await page.getByLabel('E-mail').fill(email);await page.getByLabel('Senha',{exact:true}).fill(password);await page.getByRole('button',{name:'Entrar',exact:true}).click();await expect(page).toHaveURL(/\/meus-agendamentos$/);
 const old=await page.evaluate(()=>localStorage.getItem('token'));await page.getByRole('link',{name:'Alterar senha'}).click();await page.getByLabel('Senha atual',{exact:true}).fill(password);await page.getByLabel('Nova senha',{exact:true}).fill(next);await page.getByLabel('Confirmar nova senha',{exact:true}).fill(next);await page.getByRole('button',{name:'Alterar senha',exact:true}).click();await expect(page.getByText('Senha alterada com sucesso.',{exact:true})).toBeVisible();expect(await page.evaluate(()=>localStorage.getItem('token'))).toBeNull();expect((await request.get(API+'/auth/me',{headers:{Authorization:'Bearer '+old}})).status()).toBe(401);
 await page.getByRole('link',{name:'Entrar novamente'}).click();await page.getByLabel('E-mail').fill(email);await page.getByLabel('Senha',{exact:true}).fill(next);await page.getByRole('button',{name:'Entrar',exact:true}).click();await expect(page).toHaveURL(/\/meus-agendamentos$/);
 await page.goto('/esqueci-senha');await expect(page).toHaveURL(/\/recuperar-senha$/);await page.getByLabel('E-mail').fill(email);await page.getByRole('button',{name:'Enviar link de recuperação'}).click();await expect(page.getByRole('alert').filter({hasText:'O envio por e-mail está temporariamente indisponível'})).toBeVisible();
 await page.goto('/redefinir-senha');await expect(page.getByRole('alert').filter({hasText:'Link inválido ou expirado.'})).toBeVisible();
});


test('Google UI: entry points and phone completion without a real Google account',async({page})=>{
 test.skip(LIVE || !process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,'Google UI uses a synthetic SDK and API response on isolated CI only');
 const replies=[];
 await page.route('https://accounts.google.com/gsi/client',route=>route.fulfill({
  contentType:'application/javascript',
  body:`window.google={accounts:{id:{initialize(o){this.cb=o.callback},renderButton(e){const b=document.createElement('button');b.type='button';b.textContent='Continuar com Google';b.onclick=()=>this.cb({credential:'fixture-google-token'});e.replaceChildren(b)}}}};`
 }));
 await page.route(API+'/auth/google',route=>{
  const req=route.request(),headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'content-type,authorization'};
  if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
  replies.push(req.postDataJSON());
  return route.fulfill({status:replies.length===1?201:401,headers,json:replies.length===1?{requiresPhone:true}:{message:'Invalid fixture credential'}});
 });
 for(const path of ['/signin','/signup','/comece']){
  await page.goto(path);
  await expect(page.getByRole('button',{name:'Continuar com Google'})).toBeVisible();
 }
 await page.getByRole('button',{name:'Continuar com Google'}).click();
 await expect(page.getByLabel('Telefone com DDD')).toBeVisible();
 await page.getByLabel('Telefone com DDD').fill('123');
 await page.getByRole('button',{name:'Continuar',exact:true}).click();
 await expect(page.getByText('Informe um telefone válido com DDD.')).toBeVisible();
 await page.getByLabel('Telefone com DDD').fill('21999999999');
 await page.getByRole('button',{name:'Continuar',exact:true}).click();
 await expect(page.getByText('Não foi possível entrar com Google.')).toBeVisible();
 expect(replies).toEqual([{credential:'fixture-google-token'},{credential:'fixture-google-token',phone:'21999999999'}]);
 expect(await page.evaluate(()=>localStorage.getItem('token'))).toBeNull();
});
