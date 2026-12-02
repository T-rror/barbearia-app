// @ts-nocheck -- migrated to TypeScript; detailed typing is staged per module.
"use client";
import {useState} from "react";
import {Users,Gift,ArrowUpRight,ShieldCheck} from "lucide-react";
import commercial from "../../lib/commercial-demo.cjs";
import styles from "./commercial.module.css";
const money=n=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(n/100);
export function ClientDesk({clients=null,local=false}){
 const [query,setQuery]=useState(""),[filter,setFilter]=useState("all"),[selected,setSelected]=useState(null);
 const source=clients||commercial.clients;
 const list=commercial.filterClients(source,query,filter);
 const current=list.find(c=>c.id===selected);
 return <section className={styles.panel} aria-label={local?"Clientes do espaço":"CRM demonstrativo"}><header><span className={styles.kicker}><Users size={16}/> RELACIONAMENTO</span><h3>Clientes e retorno</h3><p>{local?"Clientes derivados das contas e reservas deste espaço.":"Uma carteira fictícia para organizar a próxima ação."}</p></header>
 <div className={styles.filters}><label>Buscar cliente<input value={query} onChange={e=>{setQuery(e.target.value);setSelected(null);}} placeholder="Nome do cliente"/></label><label>Segmento<select value={filter} onChange={e=>{setFilter(e.target.value);setSelected(null);}}><option value="all">Todos</option><option value="return">Sem retorno há 30 dias</option><option value="eligible">Elegíveis para contato</option><option value="members">Assinantes</option></select></label></div>
 <p aria-live="polite">{list.length} clientes encontrados</p>
 {list.map(c=><button className={styles.client} key={c.id} aria-pressed={selected===c.id} onClick={()=>setSelected(c.id)}><span><strong>{c.name}</strong><small>{c.visits?`${c.days} dias desde a última visita · ${c.visits} visitas`:"Ainda sem reserva registrada"}</small></span><span>{commercial.segment(c)==="return"?"Revisar retorno":"Recente"}<small>{local?"Contato externo não está habilitado":c.contact?"Contato permitido na simulação":"Sem permissão de contato"}</small></span><ArrowUpRight size={16}/></button>)}
 {!list.length&&<p>Nenhum cliente corresponde à busca.</p>}
 {current&&<article className={styles.detail}><h4>{current.name} · Próxima ação</h4><p>{current.plan?"Assinante do clube":"Sem assinatura"}</p>{commercial.draft(current)?<><strong>Rascunho de mensagem</strong><p>{commercial.draft(current)}</p><small>Somente revisão. Nenhuma mensagem será enviada.</small></>:<p>Não há sugestão de contato para este cliente.</p>}<button onClick={()=>setSelected(null)}>Fechar detalhes</button></article>}
 </section>;
}
export function ClubDesk(){
 const [members,setMembers]=useState(20),[price,setPrice]=useState(100),[credits,setCredits]=useState(2),[cost,setCost]=useState(25);
 const p=commercial.club({members,priceCents:price*100,credits,serviceCostCents:cost*100});
 return <section className={styles.panel} aria-label="Simulador de clube"><header><span className={styles.kicker}><Gift size={16}/> RECEITA RECORRENTE</span><h3>Clube da casa</h3><p>Simule receita e capacidade antes de configurar um plano. Não há cobrança ou assinatura real.</p></header>
 <div className={styles.filters}>{[["Assinantes simulados",members,setMembers,0,100,1],["Mensalidade (R$)",price,setPrice,30,300,5],["Créditos por mês",credits,setCredits,1,6,1],["Custo por atendimento (R$)",cost,setCost,0,100,5]].map(([label,value,set,min,max,step])=><label key={label}>{label}<span>{value}</span><input aria-label={label} type="range" value={value} min={min} max={max} step={step} onChange={e=>set(Number(e.target.value))}/></label>)}</div>
 <div className={styles.metrics}><article><small>Receita mensal bruta</small><strong>{money(p.revenue)}</strong></article><article><small>Contribuição simulada</small><strong>{money(p.contribution)}</strong></article><article><small>Créditos a reservar</small><strong>{p.capacity}</strong></article></div>
 <p className={styles.notice}><ShieldCheck size={18}/>{p.contribution<0?"A receita não cobre os custos diretos simulados.":"Contribuição após custo direto estimado, antes de outros custos."} Nenhuma cobrança real.</p>
 </section>;
}
