const {test,expect}=require("@playwright/test");
const {randomUUID}=require("node:crypto");
const API="http://localhost:3001";
const password="fixture-password-123";
function futureDate(offset){const d=new Date();d.setUTCDate(d.getUTCDate()+offset);return d.toISOString().slice(0,10);}
async function user(request){const id=randomUUID();const email=id+"@example.test";expect((await request.post(API+"/auth/signup",{data:{name:"Cliente "+id.slice(0,6),email,phone:"21999999999",password}})).status()).toBe(201);return email;}
async function login(page,email){await page.goto("/signin");await page.getByLabel("E-mail",{exact:true}).fill(email);await page.getByLabel("Senha",{exact:true}).fill(password);await page.getByRole("button",{name:"Entrar",exact:true}).click();}
async function auth(page){return {Authorization:"Bearer "+await page.evaluate(()=>localStorage.getItem("token"))};}
test("real booking: signup, signin, reserve, persist, ownership, reschedule, cancel",async({page,request},info)=>{
 const email=randomUUID()+"@example.test",date=futureDate(info.project.name.includes("mobile")?31:30);
 await page.goto("/signup");
 for(const [label,value] of [["Nome","Cliente teste"],["Telefone","21999999999"],["E-mail",email],["Senha",password],["Confirmar senha",password]])await page.getByLabel(label,{exact:true}).fill(value);
 await page.getByRole("button",{name:"Criar Conta",exact:true}).click();await expect(page).toHaveURL(/\/agendamento$/);
 await page.getByLabel("Data",{exact:true}).fill(date);
 await expect(page.getByLabel("Horário").locator('option[value="09:00"]')).toHaveCount(1);
 await page.getByLabel("Horário").selectOption("09:00");
 await page.getByLabel("Serviço").selectOption("corte");
 await page.getByRole("button",{name:"Agendar",exact:true}).click();
 await expect(page.getByRole("heading",{name:"Agendamento realizado!"})).toBeVisible();
 const headers=await auth(page);let res=await request.get(API+"/appointment/mine",{headers});expect(res.status()).toBe(200);const item=(await res.json()).find(a=>String(a.date).startsWith(date)&&a.time==="09:00");expect(item).toBeTruthy();
 const otherEmail=await user(request);const otherLogin=await request.post(API+"/auth/signin",{data:{email:otherEmail,password}});const otherHeaders={Authorization:"Bearer "+(await otherLogin.json()).accessToken};
 expect(await (await request.get(API+"/appointment/mine",{headers:otherHeaders})).json()).toEqual([]);
 expect((await request.patch(API+"/appointment/mine/"+item.id+"/cancel",{headers:otherHeaders,data:{}})).status()).toBe(404);
 const conflict=await request.post(API+"/appointment",{headers:otherHeaders,data:{date,time:"09:00",service:"corte"}});expect(conflict.status()).toBe(409);
 await page.getByRole("link",{name:"Meus agendamentos"}).click();
 await page.getByRole("button",{name:"Remarcar",exact:true}).click();
 await page.getByLabel("Novo horário").fill("09:40");await page.getByRole("button",{name:"Confirmar",exact:true}).click();
 await expect(page.getByText("Reserva remarcada.")).toBeVisible();
 res=await request.get(API+"/appointment/mine",{headers});expect((await res.json()).find(a=>a.id===item.id).time).toBe("09:40");
 await page.reload();await expect(page.getByText(/09:40/)).toBeVisible();
 await page.getByRole("button",{name:"Cancelar reserva"}).click();await page.getByRole("button",{name:"Confirmar",exact:true}).click();await expect(page.getByText("Cancelado",{exact:true})).toBeVisible();
 res=await request.get(API+"/appointment/mine",{headers});expect((await res.json()).find(a=>a.id===item.id).status).toBe("CANCELADO");
 await page.getByRole("button",{name:"Sair",exact:true}).click();await expect(page).toHaveURL(/\/signin$/);
});
test("real booking: admin creates and completes an appointment",async({page,request},info)=>{
 const name="Cliente admin "+randomUUID().slice(0,8),date=futureDate(info.project.name.includes("mobile")?33:32);
 await login(page,"admin-fixture@example.test");await expect(page).toHaveURL(/\/admin$/);
 await page.getByRole("button",{name:"Novo agendamento"}).click();
 await page.getByPlaceholder("Nome",{exact:true}).fill(name);await page.getByPlaceholder("Telefone").fill("21999999999");await page.getByPlaceholder("Serviço").fill("corte");
 await page.locator('input[type=date]').fill(date);await page.locator('input[type=time]').fill("10:20");
 await page.getByRole("button",{name:"Criar",exact:true}).click();
 await expect(page.getByText(name,{exact:true})).toBeVisible();
 const card=page.locator(".workspace-appointment").filter({has:page.getByText(name,{exact:true})});
 await card.getByRole("button",{name:"Concluir agendamento"}).click();await page.getByRole("button",{name:"Confirmar alteração"}).click();
 await page.getByRole("button",{name:"Concluídos",exact:true}).click();await expect(page.getByText(name,{exact:true})).toBeVisible();
 const res=await request.get(API+"/appointment",{headers:await auth(page)});expect(res.status()).toBe(200);expect((await res.json()).concluidos.some(a=>a.name===name)).toBe(true);
});

test("real booking: correct CORS origin and authentication requirements",async({request,baseURL})=>{
 const origin=new URL(baseURL).origin;
 const preflight=await request.fetch(API+"/auth/signin",{method:"OPTIONS",headers:{Origin:origin,"Access-Control-Request-Method":"POST","Access-Control-Request-Headers":"content-type"}});
 expect(preflight.status()).toBe(204);
 expect(preflight.headers()["access-control-allow-origin"]).toBe(origin);
 expect((await request.get(API+"/appointment/mine")).status()).toBe(401);
 expect((await request.get(API+"/appointment",{headers:{Authorization:"Bearer invalid"}})).status()).toBe(401);
 const denied=await request.fetch(API+"/auth/signin",{method:"OPTIONS",headers:{Origin:"https://untrusted.example","Access-Control-Request-Method":"POST","Access-Control-Request-Headers":"content-type"}});
 expect(denied.headers()["access-control-allow-origin"]).toBeUndefined();
});
