// Synthetic fixtures only. No production records or outbound messaging.
const clients=Object.freeze([
 {id:"a",name:"Cliente A",days:25,visits:8,contact:true,plan:false},
 {id:"b",name:"Cliente B",days:35,visits:5,contact:true,plan:true},
 {id:"c",name:"Cliente C",days:45,visits:3,contact:false,plan:false},
 {id:"d",name:"Cliente D",days:12,visits:12,contact:true,plan:true}
]);
function segment(c){return c.days>=30?"return":"recent";}
function filterClients(list,query="",filter="all"){
 const q=String(query).trim().toLowerCase();
 return list.filter(c=>c.name.toLowerCase().includes(q)&&(filter==="all"||filter==="eligible"&&c.contact&&segment(c)==="return"||filter==="members"&&c.plan||filter==="return"&&segment(c)==="return"));
}
function draft(c){return c.contact&&segment(c)==="return"?"Olá, "+c.name+"! Faz um tempo desde seu último atendimento. Se quiser voltar, consulte nossos horários disponíveis.":null;}
function club({members,priceCents,credits,serviceCostCents}){
 if(![members,priceCents,credits,serviceCostCents].every(n=>Number.isSafeInteger(n)&&n>=0)||members>10000||priceCents>1000000||credits>100||serviceCostCents>1000000||!credits)return null;
 const revenue=members*priceCents,cost=members*credits*serviceCostCents;
 return {revenue,cost,contribution:revenue-cost,capacity:members*credits};
}
module.exports={clients,segment,filterClients,draft,club};
