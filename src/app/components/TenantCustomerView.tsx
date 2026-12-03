"use client";
import Link from "next/link";
import {ArrowRight,CalendarDays,Clock3,Scissors,House,UserRound,Users} from "lucide-react";
import styles from "../demo/studio.module.css";
import {workspaceBrand,themeStyle} from "../../lib/workspace-brand";
type Item={id:string;name:string;priceCents?:number;durationMinutes?:number;active?:boolean};
type Props={brand:ReturnType<typeof workspaceBrand>;services?:Item[];professionals?:Item[];preview?:boolean;bookingEnabled?:boolean;onBook?:(service?:string)=>void;slug?:string};
export default function TenantCustomerView({brand,services=[],professionals=[],preview=false,bookingEnabled=false,onBook}:Props){
 const canBook=bookingEnabled&&!preview&&!!onBook;
 return <section style={themeStyle(brand)} className={styles.tenant+" "+styles.liveTenant} data-brand={brand.id} data-layout={brand.layout} data-testid="tenant-customer-view">
  <header className={styles.tenantHead}>
   <div className={styles.brandMark}>{brand.logo?<img src={brand.logo} alt="Logotipo" className={styles.tenantLogo}/>:<Scissors size={21} aria-hidden="true"/>}</div>
   <div className={styles.brandTitle}>{preview?<strong>{brand.name}</strong>:<h1>{brand.name}</h1>}</div>
   {preview?<span className={styles.demoPill}>PRÉVIA</span>:<Link className={styles.demoPill} href="/">Studio · Início</Link>}
  </header>
  <div className={styles.tenantBody}>
   <div className={styles.heroPhoto+" "+styles.liveHero} data-testid="tenant-cover">
    {brand.photo&&<img className={styles.tenantCover} src={brand.photo} alt="Capa da barbearia"/>}
    <span>SEU MOMENTO</span><h2>{brand.tag||brand.name}</h2><p>{bookingEnabled?"Reserve com quem conhece seu estilo.":"Conheça nossos serviços e profissionais."}</p>
   </div>
   {canBook?<button className={styles.cta} onClick={()=>onBook?.()}>Agendar horário <ArrowRight size={18}/></button>:<p className={styles.unavailable} role="status">{bookingEnabled?"Agendamentos disponíveis no perfil público.":"Agendamentos ainda não habilitados neste estabelecimento."}</p>}
   <div className={styles.sectionHeading}><h3>Escolha seu serviço</h3></div>
   {services.filter(s=>s.active!==false).length?services.filter(s=>s.active!==false).map(s=><article className={styles.service+" "+styles.liveService} key={s.id}><div>{preview?<strong>{s.name}</strong>:<h3>{s.name}</h3>}<small>{s.durationMinutes} min</small></div><strong>{((s.priceCents??0)/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</strong>{canBook?<button className={styles.cta} onClick={()=>onBook?.(s.id)}>Escolher horário <ArrowRight size={16}/></button>:<small className={styles.disabledText}>Agendamento indisponível</small>}</article>):<p className={styles.tenantCard}>Serviços em preparação.</p>}
   {(brand.gallery??[]).length>0&&<section className="space-y-3"><h3>Conheça nosso trabalho</h3><div className="grid grid-cols-2 gap-3">{brand.gallery.map((src,i)=><img key={src} src={src} alt={"Corte da barbearia "+(i+1)} className="w-full aspect-square object-cover rounded-xl" loading="lazy"/>)}</div></section>}
   <div className={styles.sectionHeading}><h3>Profissionais</h3></div>
   {professionals.filter(p=>p.active!==false).length?professionals.filter(p=>p.active!==false).map(p=><article key={p.id} className={styles.tenantCard}><div className={styles.row}><Users size={21} aria-hidden="true"/><strong>{p.name}</strong></div></article>):<p className={styles.tenantCard}>A equipe será apresentada em breve.</p>}
  </div>
  <nav className={styles.bottomNav} aria-label={preview?"Navegação da prévia":"Navegação do estabelecimento"}>
   <span aria-current="page"><House size={21}/><small>Início</small></span>
   {canBook?<button onClick={()=>onBook?.()}><CalendarDays size={21}/><small>Agendar</small></button>:<span aria-disabled="true"><CalendarDays size={21}/><small>Agendar</small></span>}
   {canBook?<Link href="/meus-agendamentos"><Clock3 size={21}/><small>Reservas</small></Link>:<span aria-disabled="true"><Clock3 size={21}/><small>Reservas</small></span>}
   {preview?<span><UserRound size={21}/><small>Perfil</small></span>:<Link href="/meus-agendamentos"><UserRound size={21}/><small>Perfil</small></Link>}
  </nav>
 </section>;
}
