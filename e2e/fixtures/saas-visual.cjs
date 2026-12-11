const {expect}=require('@playwright/test');
const themes=['urban','classic','studio'];
// Isolated visual fixtures. No requests are sent to a real backend.
async function customerJourney(page,theme,capture){
 const name='Barbearia '+theme,slug='qa-'+theme,service='Corte '+theme,professional='Profissional '+theme,date=new Date(Date.now()+3*86400000).toISOString().slice(0,10);
 const profile={name,slug,timezone:'America/Sao_Paulo',bookingEnabled:true,brand:{id:theme,tag:'Identidade '+theme},services:[{id:'service-'+theme,name:service,priceCents:4500,durationMinutes:30}],professionals:[{id:'professional-'+theme,name:professional}]};
 const cors={'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,PATCH,OPTIONS','access-control-allow-headers':'authorization,content-type'};
 let attempts=0;
 await page.route('http://localhost:3001/**',async route=>{
  const req=route.request(),url=new URL(req.url()),p=url.pathname,m=req.method(),reply=(json,status=200)=>route.fulfill({status,headers:cors,json});
  if(m==='OPTIONS')return route.fulfill({status:204,headers:cors});
  if(p==='/public/barbershops/'+slug)return reply(profile);
  if(p==='/public/barbershops/'+slug+'-blocked')return reply({...profile,slug:slug+'-blocked',name:name+' indisponível',bookingEnabled:false});
  if(p==='/public/barbershops/'+slug+'/availability')return reply({date:url.searchParams.get('date'),slots:['09:00','10:00','11:00']});
  if(p==='/auth/signin'){attempts++;return attempts===1?reply({message:'Unauthorized'},401):reply({accessToken:'visual-fixture-token',role:'CLIENTE'},201);}
  if(p==='/auth/me')return reply({id:'visual-customer',name:'Cliente QA',role:'CLIENTE',memberships:[]});
  if(p==='/public/barbershops/'+slug+'/bookings'&&m==='POST'){expect(req.postDataJSON()).toEqual({serviceId:profile.services[0].id,professionalId:profile.professionals[0].id,date,time:'09:00'});return reply({id:'visual-booking',serviceName:service,professionalName:professional,startAt:date+'T12:00:00.000Z',endAt:date+'T12:30:00.000Z',priceCents:4500,status:'PENDENTE'},201);}
  return reply({message:'Not found'},404);
 });
 await page.goto('/b/'+slug);await expect(page.getByRole('heading',{name,exact:true})).toBeVisible();await expect(page.getByTestId('tenant-customer-view')).toHaveAttribute('data-brand',theme);await expect(page.getByRole('button',{name:'Agendar horário',exact:true})).toBeVisible();await capture('01-public-profile');
 await page.getByRole('button',{name:'Agendar horário',exact:true}).click();await expect(page.getByRole('heading',{name:'Agendar horário',exact:true})).toBeVisible();await expect(page.getByLabel('Serviço')).toHaveValue(profile.services[0].id);await expect(page.getByLabel('Profissional')).toHaveValue(profile.professionals[0].id);await page.getByRole('button',{name:'09:00',exact:true}).waitFor();await capture('02-booking-form');
 await page.getByLabel('Data',{exact:true}).fill(date);await page.getByRole('button',{name:'09:00',exact:true}).click();await expect(page.getByRole('button',{name:'09:00',exact:true})).toHaveAttribute('aria-pressed','true');await capture('03-selected-slot');
 await page.getByRole('button',{name:'Confirmar agendamento'}).click();await expect(page).toHaveURL(/\/signin\?retomar=1$/);await expect(page.getByLabel('E-mail')).toBeVisible();await capture('04-signin');
 await page.getByLabel('E-mail').fill('qa@example.test');await page.getByLabel('Senha',{exact:true}).fill('invalid-password');await page.getByRole('button',{name:'Entrar',exact:true}).click();await expect(page.getByRole('main').getByRole('alert')).toContainText('E-mail ou senha incorretos');await capture('05-invalid-login');
 await page.getByLabel('Senha',{exact:true}).fill('fixture-password');await page.getByRole('button',{name:'Entrar',exact:true}).click();await expect(page).toHaveURL(new RegExp('/b/'+slug+'/agendar$'));await expect(page.getByRole('button',{name:'09:00',exact:true})).toHaveAttribute('aria-pressed','true');await capture('06-resumed-selection');
 await page.getByRole('button',{name:'Confirmar agendamento'}).click();await expect(page.getByRole('heading',{name:'Agendamento realizado!'})).toBeVisible();await expect(page.getByText(service+' · '+professional,{exact:true})).toBeVisible();await capture('07-confirmation');
 await page.goto('/b/'+slug+'-blocked');await expect(page.getByRole('heading',{name:name+' indisponível',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Agendar horário',exact:true})).toHaveCount(0);await capture('08-blocked-profile');
 await page.goto('/b/'+slug+'-blocked/agendar');await expect(page.getByRole('heading',{name:'Agendamentos indisponíveis'})).toBeVisible();await capture('09-blocked-booking');
 await page.goto('/b/qa-nonexistent');await expect(page.getByRole('heading',{name:'Este perfil não está disponível'})).toBeVisible();await capture('10-not-found');
}
module.exports={themes,customerJourney};
