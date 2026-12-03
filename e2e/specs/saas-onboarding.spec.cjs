const {test,expect}=require('@playwright/test');
const cors={'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,PATCH,OPTIONS','access-control-allow-headers':'authorization,content-type'};
test('barber creates a normal account, private workspace and shares public profile',async({page})=>{
 let workspace=null;const slug='barbearia-teste';
 const token=[Buffer.from('{}').toString('base64url'),Buffer.from(JSON.stringify({id:'fixture',role:'CLIENTE',exp:4102444800})).toString('base64url'),'fixture'].join('.');
 await page.route('http://localhost:3001/**',async r=>{
  const req=r.request(),p=new URL(req.url()).pathname,m=req.method(),reply=(json,status=200)=>r.fulfill({status,headers:cors,json});
  if(m==='OPTIONS')return r.fulfill({status:204,headers:cors});
  if(p==='/auth/signup'){expect(req.postDataJSON().role).toBeUndefined();return reply({id:'fixture'},201);}
  if(p==='/auth/signin')return reply({accessToken:token,role:'CLIENTE'},201);
  if(p==='/auth/me')return reply({role:'CLIENTE'});
  if(p==='/workspaces/mine')return reply(workspace?[workspace]:[]);
  if(p==='/workspaces'&&m==='POST'){workspace={id:'ws-1',...req.postDataJSON(),timezone:'America/Sao_Paulo',status:'DRAFT'};return reply(workspace,201);}
  if(p==='/workspaces/ws-1/publish'){workspace.status='PUBLISHED';return reply({success:true});}
  if(p==='/public/barbershops/'+slug&&workspace?.status==='PUBLISHED')return reply({name:workspace.name,slug,timezone:workspace.timezone,bookingEnabled:false});
  return reply({message:'not found'},404);
 });
 await page.goto('/comece');
 for(const [label,value] of [['Nome','Barbeiro Teste'],['Telefone','21999999999'],['E-mail','barber@example.test'],['Senha','example-password'],['Confirmar senha','example-password']])await page.getByLabel(label,{exact:true}).fill(value);
 await page.getByRole('button',{name:'Criar conta profissional',exact:true}).click();
 await expect(page).toHaveURL(/\/painel\/configuracao$/);
 await page.getByLabel('Nome da barbearia',{exact:true}).fill('Barbearia Teste');
 await page.getByLabel('Endereço do link',{exact:true}).fill(slug);
 await page.getByRole('button',{name:'Criar espaço',exact:true}).click();
 await expect(page.getByText('RASCUNHO',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Publicar perfil',exact:true}).click();
 await expect(page.getByRole('link',{name:'Ver perfil público',exact:true})).toHaveAttribute('href','/b/'+slug);
 await page.getByRole('link',{name:'Ver perfil público',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Barbearia Teste',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Agendar horário'})).toHaveCount(0);await expect(page.getByRole('heading',{name:'Serviços em preparação'})).toBeVisible();
});
