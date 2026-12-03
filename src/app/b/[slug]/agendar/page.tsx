"use client";
import {useEffect,useRef,useState} from "react";
import {useParams,useRouter} from "next/navigation";
import Link from "next/link";
import api from "../../../../lib/api";
import {workspaceBrand,themeStyle} from "../../../../lib/workspace-brand";
import styles from "../../../demo/studio.module.css";
const today=()=>new Date(Date.now()-3*3600000).toISOString().slice(0,10);
const dateMax=()=>new Date(Date.now()-3*3600000+30*86400000).toISOString().slice(0,10);
export default function BookTenant(){
 const {slug}=useParams();
 return <TenantBookingForm key={String(slug)} slug={String(slug)}/>;
}
function TenantBookingForm({slug}:{slug:string}){
 const router=useRouter(),root="/public/barbershops/"+encodeURIComponent(String(slug)),path="/b/"+encodeURIComponent(String(slug)),draftKey="studio-booking:"+slug;
 const [profile,setProfile]=useState<any>(null),[state,setState]=useState("loading"),[service,setService]=useState(""),[professional,setProfessional]=useState(""),[date,setDate]=useState(today),[time,setTime]=useState(""),[slots,setSlots]=useState<string[]>([]),[loading,setLoading]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(""),[confirmed,setConfirmed]=useState<any>(null);
 const seq=useRef(0),submitting=useRef(false);
 useEffect(()=>{let active=true;api.get(root).then(({data})=>{if(!active)return;setProfile(data);if(data.bookingEnabled!==true){setState("blocked");return;}
 let draft:any={};try{draft=JSON.parse(sessionStorage.getItem(draftKey)||"{}");}catch{}
 const requested=new URLSearchParams(window.location.search).get("service");
 const s=data.services.find(s=>s.id===requested)||data.services.find(s=>s.id===draft.service)||data.services[0],p=data.professionals.find(p=>p.id===draft.professional)||data.professionals[0];
 setService(s?.id||"");setProfessional(p?.id||"");if(draft.date>=today()&&draft.date<=dateMax())setDate(draft.date);setTime(draft.time||"");setState("ready");}).catch(()=>{if(active)setState("blocked");});return()=>{active=false;};},[slug]);
 async function refresh(){if(!service||!professional||!date||state!=="ready")return;const current=++seq.current;setLoading(true);setSlots([]);try{const {data}=await api.get(root+"/availability",{params:{serviceId:service,professionalId:professional,date}});if(current===seq.current){setSlots(data.slots);setTime(t=>data.slots.includes(t)?t:"");}}catch(e){if(current===seq.current){setTime("");setError(e.response?.status===404?"Agendamento indisponível.":"Não foi possível consultar os horários.");}}finally{if(current===seq.current)setLoading(false);}}
 useEffect(()=>{refresh();return()=>{seq.current++;};},[service,professional,date,state]);
 function login(){sessionStorage.setItem(draftKey,JSON.stringify({service,professional,date,time}));sessionStorage.setItem("tenantBookingReturn",path+"/agendar");router.push("/signin?retomar=1");}
 async function reserve(e){e.preventDefault();if(submitting.current||!slots.includes(time)||loading)return;if(!localStorage.getItem("token")){login();return;}submitting.current=true;setBusy(true);setError("");try{const {data}=await api.post(root+"/bookings",{serviceId:service,professionalId:professional,date,time});sessionStorage.removeItem(draftKey);setConfirmed(data);}catch(e){if(e.response?.status===401){localStorage.removeItem("token");login();return;}setError(e.response?.status===409?"Este horário acabou de ser reservado. Escolha outro.":"Não foi possível reservar. Confira a disponibilidade.");await refresh();}finally{submitting.current=false;setBusy(false);}}
 const brand=workspaceBrand(profile?.name||"Barbearia",profile?.brand);
 return <main className={styles.tenant+" "+styles.liveTenant} style={themeStyle(brand)} data-layout={brand.layout}><header className={styles.tenantHead}><strong>{brand.name}</strong><Link href={path} className={styles.demoPill}>Voltar ao perfil</Link></header><div className={styles.tenantBody}>
 {state==="loading"?<p role="status">Carregando agenda…</p>:state==="blocked"?<h1>Agendamentos indisponíveis</h1>:confirmed?<section className={styles.review}><h1>Agendamento realizado!</h1><strong>{confirmed.serviceName} · {confirmed.professionalName}</strong><p>{new Date(confirmed.startAt).toLocaleString("pt-BR",{timeZone:"America/Sao_Paulo"})}</p><p>{(confirmed.priceCents/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</p><Link className={styles.cta} href="/meus-agendamentos">Minhas reservas</Link></section>:<form className="space-y-4" onSubmit={reserve}>
 <h1 className="text-2xl font-bold mt-4">Agendar horário</h1>
 <label className="block">Serviço<select className="ui-field mt-2" value={service} disabled={busy} onChange={e=>{setTime("");setError("");setService(e.target.value);}}>{profile.services.map(s=><option key={s.id} value={s.id}>{s.name} · {(s.priceCents/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})} · {s.durationMinutes} min</option>)}</select></label>
 <label className="block">Profissional<select className="ui-field mt-2" value={professional} disabled={busy} onChange={e=>{setTime("");setError("");setProfessional(e.target.value);}}>{profile.professionals.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
 <label className="block">Data<input className="ui-field mt-2" type="date" value={date} min={today()} max={dateMax()} required disabled={busy} onChange={e=>{setTime("");setError("");setDate(e.target.value);}}/></label>
 <h2>Horários disponíveis</h2>{loading?<p role="status">Consultando horários…</p>:slots.length===0?<p>Não há horários disponíveis para essa data.</p>:<div className={styles.options}>{slots.map(t=><button type="button" key={t} aria-pressed={time===t} disabled={busy} onClick={()=>setTime(t)}>{t}</button>)}</div>}
 {error&&<p role="alert">{error}</p>}<p className={styles.note}>Horário de Brasília · reservas para os próximos 30 dias.</p>
 <button className={styles.cta} disabled={!slots.includes(time)||loading||busy} aria-disabled={!slots.includes(time)||loading||busy} type="submit">{busy?"Confirmando…":"Confirmar agendamento"}</button>
 </form>}
 </div></main>;
}
