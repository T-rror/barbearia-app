// @ts-nocheck -- migrated to TypeScript; detailed typing is staged per module.
"use client";

import {useState} from "react";
import Link from "next/link";
import {ArrowUpRight, ArrowLeft, ArrowRight, CalendarDays, Check, ChevronRight, Clock3, Gift, House, Scissors, UserRound, Users, LayoutDashboard, Palette, Smartphone, Monitor, Sparkles, Wallet, Menu, X} from "lucide-react";
import styles from "./studio.module.css";
import brandTools from "../../lib/brand-demo.cjs";

export const brands = [
 {id:"urban",name:"Urban Barber",tag:"Cortes que definem seu estilo.",city:"Campinas • SP",bg:"#141414",surface:"#222222",text:"#F5F2ED",muted:"#B5B0A8",accent:"#F3A45B",on:"#17120D",photo:"/imagens/corte1.jpg",font:"sans-serif",layout:"compact"},
 {id:"classic",name:"Classic Club",tag:"O ritual de cuidar de si.",city:"Rio de Janeiro • RJ",bg:"#F7F1E7",surface:"#FFFFFF",text:"#2A2020",muted:"#675B58",accent:"#762B3E",on:"#FFFFFF",photo:"/imagens/corte2.jpg",font:"Georgia, serif",layout:"editorial"},
 {id:"studio",name:"Studio 21",tag:"Seu tempo. Seu melhor corte.",city:"São Paulo • SP",bg:"#F4F7FB",surface:"#FFFFFF",text:"#14243A",muted:"#52627A",accent:"#2459B5",on:"#FFFFFF",photo:"/imagens/corte3.jpg",font:"sans-serif",layout:"rounded"}
];
const services=[{id:"classic",name:"Corte clássico",description:"Precisão e acabamento.",duration:40,price:50},{id:"fade",name:"Degradê",description:"Transição suave, estilo definido.",duration:45,price:60},{id:"combo",name:"Corte + barba",description:"Experiência completa.",duration:60,price:85}];
export const staff=["Mateus","Gabriel","Lucas"];
const money=n=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0}).format(n);
const dates=()=>["Dia 1","Dia 2","Dia 3","Dia 4","Dia 5","Dia 6","Dia 7"].map((label,i)=>({key:String(i),label}));
function theme(b){return {"--tenant-bg":b.bg,"--tenant-surface":b.surface,"--tenant-text":b.text,"--tenant-muted":b.muted,"--tenant-accent":b.accent,"--tenant-on":brandTools.safeButton(b.accent,b.on),"--tenant-ink":brandTools.safeInk(b.accent,b.surface,b.text),"--tenant-display":b.font};}
const contrast=brandTools.contrast;
export function BrandApp({brand}){
 const [tab,setTab]=useState("home"),[step,setStep]=useState(0),[service,setService]=useState("combo"),[person,setPerson]=useState(staff[0]),[day,setDay]=useState("0"),[time,setTime]=useState("15:30"),[reservation,setReservation]=useState(null);
 const [days]=useState(dates);const selected=services.find(s=>s.id===service);
 const reset=(id="combo")=>{setService(id);setStep(0);setTab("book");};
 const nav=[["home","Início",House],["book","Agendar",CalendarDays],["reservations","Reservas",Clock3],["profile","Perfil",UserRound]];
 const solo=brand.id==="studio";
 return <section style={theme(brand)} className={styles.tenant} data-brand={brand.id} data-layout={brand.layout} aria-label={"Aplicativo demonstrativo "+brand.name}>
 <header className={styles.tenantHead}><div className={styles.brandMark}><Scissors size={21} aria-hidden="true"/></div><div className={styles.brandTitle}><strong>{brand.name}</strong><small>{brand.city}</small></div><span className={styles.demoPill}>PRÉVIA</span></header>
 <div className={styles.tenantBody}>
 {tab==="home"&&<>
 <div className={styles.heroPhoto} style={{backgroundImage:"linear-gradient(0deg, rgba(0,0,0,.88), rgba(0,0,0,.12)), url("+brand.photo+")"}}><span>SEU MOMENTO</span><h2>{brand.tag}</h2><p>Reserve com quem conhece seu estilo.</p></div>
 <button className={styles.cta} onClick={()=>reset()}>Agendar meu horário <ArrowRight size={18}/></button>
 <div className={styles.sectionHeading}><h3>Seu próximo atendimento</h3><button onClick={()=>setTab("reservations")}>Ver reservas</button></div>
 <article className={styles.tenantCard}><div className={styles.row}><CalendarDays size={21}/><div><strong>{reservation?reservation.name:"Corte + barba"}</strong><small>{reservation?reservation.date+" · "+reservation.time:"Exemplo · Sexta, 15h30"}</small></div></div><span className={styles.tag}>{reservation?"Simulado":"Exemplo"}</span></article>
 <div className={styles.sectionHeading}><h3>Seu estilo, de novo.</h3></div><article className={styles.tenantCard}><div><strong>Repetir último corte</strong><small>Corte clássico · {staff[0]}</small></div><button className={styles.tenantIcon} aria-label="Repetir último corte" onClick={()=>reset("classic")}><ArrowUpRight size={19}/></button></article>
 <div className={styles.membership}><Gift size={24}/><div><small>CLUBE DA CASA · DEMO</small><h3>Seu estilo, sempre.</h3><p>Conheça o clube e seus benefícios.</p></div><button className={styles.tenantIcon} aria-label="Ver benefícios" onClick={()=>setTab("benefits")}><ChevronRight/></button></div>
 <div className={styles.sectionHeading}><h3>Escolha seu serviço</h3></div>{services.map(s=><button key={s.id} className={styles.service} onClick={()=>reset(s.id)}><div><strong>{s.name}</strong><small>{s.duration} min · {s.description}</small></div><strong>{money(s.price)}</strong></button>)}
 </>}
 {tab==="book"&&<>
 <div className={styles.sectionHeading}><h2>Seu agendamento</h2><span>Etapa {step+1}/3</span></div><div className={styles.progress}>{[0,1,2].map(i=><span key={i} data-filled={i<=step}/>)}</div>
 {step===0&&<><h3>Escolha o serviço</h3>{services.map(s=><button key={s.id} aria-pressed={service===s.id} className={styles.choice} onClick={()=>setService(s.id)}><div><strong>{s.name}</strong><small>{s.duration} min</small></div><strong>{money(s.price)}</strong>{service===s.id&&<Check size={18}/>}</button>)}{!solo&&<><h3>Seu profissional</h3><div className={styles.options}>{staff.map(s=><button key={s} aria-pressed={person===s} onClick={()=>setPerson(s)}>{s}</button>)}</div></>}</>}
 {step===1&&<><h3>Escolha o dia</h3><div className={styles.options}>{days.map(d=><button key={d.key} aria-pressed={day===d.key} onClick={()=>setDay(d.key)}>{d.label}</button>)}</div><h3>Horários ilustrativos</h3><div className={styles.options}>{["09:00","10:30","13:00","14:30","15:30","17:00"].map(h=><button key={h} aria-pressed={time===h} onClick={()=>setTime(h)}>{h}</button>)}</div><p className={styles.note}>Horários fictícios, sem consulta à agenda real.</p></>}
 {step===2&&<><h3>Revise seu atendimento</h3><article className={styles.review}><strong>{selected.name}</strong><span>{solo?"Profissional Studio 21":person}</span><span>{days.find(d=>d.key===day)?.label} · {time}</span><span>{selected.duration} min</span><strong>{money(selected.price)}</strong></article><p className={styles.note}>Demonstração: nenhuma reserva ou cobrança real será criada.</p></>}
 <button className={styles.cta} onClick={()=>{if(step<2){setStep(step+1);}else{setReservation({name:selected.name,date:days.find(d=>d.key===day)?.label,time});setTab("reservations");setStep(0);}}}>{step===2?"Simular confirmação":"Continuar"} <ArrowRight size={18}/></button>
 {step>0&&<button className={styles.subtle} onClick={()=>setStep(step-1)}><ArrowLeft size={16}/> Voltar</button>}
 </>}
 {tab==="reservations"&&<><h2>Minhas reservas</h2><article className={styles.review}><CalendarDays size={30}/><strong>{reservation?reservation.name:"Nenhuma reserva simulada"}</strong><span>{reservation?reservation.date+" · "+reservation.time:"Experimente o fluxo de agendamento."}</span>{reservation&&<><span>Reserva demonstrativa · sem valor real</span><button className={styles.subtle} onClick={()=>setReservation(null)}>Cancelar simulação</button></>}</article><button className={styles.cta} onClick={()=>reset()}>Novo agendamento</button></>}
 {tab==="benefits"&&<><h2>Clube e benefícios</h2><div className={styles.membership}><Gift size={26}/><div><h3>Clube da casa</h3><p>Exemplo de plano mensal · 2 créditos de corte.</p></div></div><article className={styles.review}><strong>7 de 10 pontos</strong><div className={styles.progress}><span data-filled="true"/><span data-filled="true"/><span/></div><span>Programa demonstrativo. Não há compra ou resgate.</span></article><button className={styles.cta} onClick={()=>setTab("home")}>Voltar ao início</button></>}
 {tab==="profile"&&<><h2>Meu perfil</h2><article className={styles.review}><UserRound size={30}/><strong>Cliente demonstração</strong><span>Dados fictícios · sem conta real.</span></article><button className={styles.service} onClick={()=>setTab("benefits")}><strong>Meus benefícios</strong><ChevronRight/></button><button className={styles.service} onClick={()=>reset("classic")}><strong>Repetir meu estilo</strong><ChevronRight/></button></>}
 </div>
 <nav className={styles.bottomNav} aria-label="Navegação do aplicativo">{nav.map(([id,label,Icon])=><button key={id} aria-current={tab===id?"page":undefined} onClick={()=>id==="book"?reset():setTab(id)}><Icon size={21}/><small>{label}</small></button>)}</nav>
 </section>;
}
