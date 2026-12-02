// @ts-nocheck -- migrated to TypeScript; detailed typing is staged per module.
"use client";
import {useEffect,useState} from "react";
import {Sparkles,Target,CalendarClock,CheckCircle2,ArrowRight} from "lucide-react";
import growth from "../../lib/growth-demo.cjs";
import styles from "./growth.module.css";
const money=c=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(c/100);
export default function GrowthAssistant({onNavigate,brandId,appointments=null,clients=null,local=false}){
 const [target,setTarget]=useState(12000),[ticket,setTicket]=useState(60),[days,setDays]=useState(12),[slots,setSlots]=useState(5),[dismissed,setDismissed]=useState([]),[question,setQuestion]=useState("next");
 const [saved,setSaved]=useState("");
 const storageKey="barber-demo-goals-v1:"+brandId;
 useEffect(()=>{try{const v=growth.readGoal(localStorage.getItem(storageKey));if(v){setTarget(v.target);setTicket(v.ticket);setDays(v.days);setSlots(v.slots);}}catch{}},[storageKey]);
 function saveGoal(){try{localStorage.setItem(storageKey,JSON.stringify({target,ticket,days,slots}));setSaved(local?"Meta local salva neste navegador.":"Meta demonstrativa salva neste navegador.");}catch{setSaved("Não foi possível salvar neste navegador.");}}
 function resetGoal(){setTarget(12000);setTicket(60);setDays(12);setSlots(5);try{localStorage.removeItem(storageKey);setSaved("Meta restaurada.");}catch{setSaved("Meta restaurada nesta sessão.");}}
 const realizedCents=appointments?appointments.reduce((total,item)=>total+(Number(item.priceCents)||0),0):840000;
 const inactiveClients=clients?clients.filter(client=>client.days>=30).length:12;
 const pendingConfirmations=appointments?appointments.filter(item=>item.status==="PENDENTE").length:3;
 const freeSlots=appointments?Math.max(0,6-appointments.filter(item=>item.status==="PENDENTE").length):6;
 const p=growth.plan({targetCents:target*100,realizedCents,ticketCents:ticket*100,days,slotsPerDay:slots});
 const all=growth.opportunities({freeSlots,ticketCents:ticket*100,inactiveClients,renewals:5,pendingConfirmations});
 const actions=all.filter(a=>!dismissed.includes(a.id));
 return <section className={styles.root} aria-label="Assistente de crescimento">
  <div className={styles.intro}><span className={styles.kicker}><Sparkles size={15}/> {local?"PLANEJAMENTO LOCAL":"ASSISTENTE · DEMONSTRAÇÃO"}</span><h3>Um plano para crescer.</h3><p>{local?"Estimativas baseadas nas reservas e clientes deste navegador. Nenhuma ação externa será enviada.":"Metas e próximos passos calculados localmente, sem IA generativa e sem dados reais."}</p></div>
  <div className={styles.goal}><div className={styles.goalTop}><span><Target size={18}/> Meta mensal</span><strong>{money(realizedCents)} <small>/ {money(target*100)}</small></strong></div><progress aria-label="Progresso da meta" max={100} value={p.valid?p.progress:0}/><div className={styles.summary}><span>{p.valid?Math.round(p.progress):0}% realizado</span><span>{p.valid?money(p.gap):"—"} restantes</span></div></div>
  <fieldset className={styles.controls}><legend>Simule seu plano</legend>{[["Meta mensal (R$)",target,setTarget,3000,30000,500],["Ticket médio (R$)",ticket,setTicket,25,200,5],["Dias restantes",days,setDays,1,31,1],["Vagas por dia",slots,setSlots,0,20,1]].map(([label,value,set,min,max,step])=><label key={label}>{label}<output>{value}</output><input aria-label={label} type="range" min={min} max={max} step={step} value={value} onChange={e=>{set(Number(e.target.value));setSaved("");}}/></label>)}</fieldset>
  <div className={styles.buttons}><button onClick={saveGoal}>Salvar meta local</button><button onClick={resetGoal}>Restaurar meta</button></div>{saved&&<p aria-live="polite" className={styles.feedback}>{saved}</p>}
  <div className={styles.stats}><div><small>Atendimentos adicionais</small><strong>{p.valid?p.required:"—"}</strong></div><div><small>Média diária necessária</small><strong>{p.valid?p.daily.toFixed(1).replace(".",","):"—"}</strong></div><div><small>Capacidade restante</small><strong>{p.valid?p.capacity:"—"}</strong></div></div>
  <p role="status" className={styles.notice}>{p.valid?(p.possible?"A meta cabe na capacidade informada.":"A meta excede a capacidade informada. Ajuste o plano, não sua saúde."):"Dados inválidos."} Receita bruta; não garante demanda ou lucro.</p>
  <section className={styles.weekly} aria-label="Plano por período"><h3>Seu plano de trabalho</h3><p>Distribuição por blocos de até sete dias de trabalho restantes; não são semanas do calendário.</p>{growth.weeklyPlan(p,days,slots).map(w=><article key={w.period}><div><strong>Período {w.period}</strong><small>{w.workdays} dias de trabalho · capacidade {w.capacity}</small></div><strong>{w.target} atend.</strong><progress aria-label={"Meta do período "+w.period} max={Math.max(1,w.capacity)} value={w.target}/></article>)}{p.valid&&!p.possible&&<p>Ficam {p.required-p.capacity} atendimentos além da capacidade informada.</p>}</section>
  <div className={styles.head}><h3>Próximas ações</h3><button onClick={()=>setDismissed([])}>Restaurar sugestões</button></div>
  {!actions.length&&<p>Nenhuma sugestão pendente.</p>}
  {actions.slice(0,3).map(a=><article key={a.id} className={styles.action}><CalendarClock size={22}/><div><strong>{a.title}</strong><p>{a.why}</p>{a.grossCents!==undefined&&<p>Até {money(a.grossCents)} em receita bruta teórica.</p>}<div className={styles.buttons}><button onClick={()=>onNavigate(a.action)}>Revisar <ArrowRight size={14}/></button><button onClick={()=>setDismissed(prev=>[...prev,a.id])}>Dispensar</button></div></div></article>)}
  <div className={styles.ask}><h3><CheckCircle2 size={18}/> Pergunte ao assistente</h3><label>Escolha uma pergunta<select value={question} onChange={e=>setQuestion(e.target.value)}><option value="next">Qual a próxima ação?</option><option value="capacity">Minha meta é viável?</option><option value="goal">Quantos atendimentos faltam?</option></select></label><p aria-live="polite">{growth.explain(question,p,actions)}</p><small>Respostas por regras locais. Nenhum LLM carregado; nenhuma campanha enviada.</small></div>
 </section>;
}
