// Deterministic, demo-only growth engine. Integer cents prevent floating currency errors.
function whole(n,max=Number.MAX_SAFE_INTEGER){return Number.isSafeInteger(n)&&n>=0&&n<=max?n:null;}
function plan({targetCents,realizedCents,ticketCents,days,slotsPerDay}){
 const t=whole(targetCents,1000000000),r=whole(realizedCents,1000000000),p=whole(ticketCents,10000000),d=whole(days,31),s=whole(slotsPerDay,100);
 if([t,r,p,d,s].includes(null)||!t||!p||!d)return {valid:false};
 const gap=Math.max(0,t-r),required=Math.ceil(gap/p),capacity=d*s;
 return {valid:true,gap,required,daily:required/d,capacity,possible:required<=capacity,progress:Math.min(100,r/t*100),potentialCents:capacity*p};
}
function opportunities(input){
 const slots=whole(input.freeSlots,1000),ticket=whole(input.ticketCents,10000000),clients=whole(input.inactiveClients,100000),renewals=whole(input.renewals,100000),confirmations=whole(input.pendingConfirmations,100000);
 const result=[];
 if(confirmations>0)result.push({id:"confirm",title:"Revisar confirmações",why:confirmations+" reservas aguardam confirmação.",action:"agenda",priority:1});
 if(slots>0&&ticket>0)result.push({id:"slots",title:"Preencher horários livres",why:slots+" vagas disponíveis na amostra.",grossCents:slots*ticket,action:"agenda",priority:2});
 if(renewals>0)result.push({id:"renew",title:"Revisar renovações do clube",why:renewals+" assinaturas próximas do vencimento.",action:"growth",priority:3});
 if(clients>0)result.push({id:"return",title:"Revisar clientes sem retorno",why:clients+" clientes na amostra.",action:"clients",priority:4});
 return result.sort((a,b)=>a.priority-b.priority);
}
function explain(question,p,actions){
 if(!p.valid)return "Revise a meta, ticket e dias disponíveis antes de calcular.";
 if(question==="capacity")return p.possible?"A meta cabe na capacidade informada. Isso não garante demanda.":"A capacidade informada não cobre a meta. Ajuste ticket, meta ou disponibilidade, respeitando pausas.";
 if(question==="next")return actions[0]?actions[0].title+". "+actions[0].why:"Nenhuma oportunidade identificada nos dados disponíveis.";
 return p.required+" atendimentos adicionais são necessários pelo ticket informado. O resultado é uma simulação de receita bruta.";
}
// Allocate the remaining target across blocks of up to seven available workdays.
function weeklyPlan(p,days,slots){
 if(!p.valid||!whole(days,31)||whole(slots,100)===null)return [];
 let left=p.required;
 const result=[];
 for(let start=0;start<days;start+=7){
  const workdays=Math.min(7,days-start),capacity=workdays*slots;
  const target=Math.min(capacity,Math.ceil(left*workdays/(days-start)));
  result.push({period:result.length+1,workdays,capacity,target});
  left-=target;
 }
 return result;
}
function readGoal(raw){
 try{
  const v=JSON.parse(raw);
  if(!v||![v.target,v.ticket,v.days,v.slots].every(Number.isSafeInteger))return null;
  if(v.target<3000||v.target>30000||v.target%500||v.ticket<25||v.ticket>200||v.ticket%5||v.days<1||v.days>31||v.slots<0||v.slots>20)return null;
  return {target:v.target,ticket:v.ticket,days:v.days,slots:v.slots};
 }catch{return null;}
}
module.exports={plan,opportunities,explain,weeklyPlan,readGoal};
