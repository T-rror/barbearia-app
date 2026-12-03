// @ts-nocheck -- migrated to TypeScript; detailed typing is staged per module.
"use client";
import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {CalendarDays,Gift,UserRound,Repeat2} from "lucide-react";
import TenantReschedule from "../components/TenantReschedule";
import ExperienceShell from "../components/ExperienceShell";
import api from "../../lib/api";
import {ownsWorkspace} from "../../lib/account-context";
import {isLocalMode} from "../../lib/local-mode";
import { legacyBookingEnabled } from "../../lib/booking-policy";

export default function MyBookings(){
 const router=useRouter();
 const [tenantItems,setTenantItems]=useState([]),[items,setItems]=useState([]),[profile,setProfile]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState(""),[notice,setNotice]=useState(""),[edit,setEdit]=useState(null),[busy,setBusy]=useState(false),[section,setSection]=useState(legacyBookingEnabled?"reservas":"perfil");
 const signout=()=>{localStorage.removeItem("token");sessionStorage.removeItem("bookingDraft");router.replace("/signin");};
 async function load(){
  setLoading(true);setError("");
  try{const [reservations,me,tenant]=await Promise.all([legacyBookingEnabled?api.get("/appointment/mine"):Promise.resolve({data:[]}),api.get("/auth/me"),!isLocalMode&&!legacyBookingEnabled?api.get("/bookings/mine"):Promise.resolve({data:[]})]);setTenantItems(tenant.data);if(!Array.isArray(reservations.data))throw Error("Invalid response");setItems(reservations.data);setProfile(me.data);}
  catch(e){if(e.response?.status===401){signout();return;}setError("Não foi possível carregar suas informações. Tente novamente.");}
  finally{setLoading(false);}
 }
 useEffect(()=>{if(!localStorage.getItem("token")){router.replace("/signin");return;}load();},[]);
 const completed=useMemo(()=>items.filter(item=>item.status==="CONCLUIDO"),[items]);
 const latest=useMemo(()=>[...items].filter(item=>item.status==="CONCLUIDO").sort((a,b)=>`${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`))[0],[items]);
 function repeat(item){sessionStorage.setItem("bookingDraft",JSON.stringify({service:item.service}));router.push("/agendamento");}
 async function change(e){
  e.preventDefault();if(busy)return;setBusy(true);setError("");setNotice("");
  try{await api.patch("/appointment/mine/"+encodeURIComponent(edit.id)+"/"+(edit.mode==="cancel"?"cancel":"reschedule"),edit.mode==="cancel"?{}:{date:edit.date,time:edit.time});setNotice(edit.mode==="cancel"?"Reserva cancelada.":"Reserva remarcada.");setEdit(null);await load();}
  catch(e){if(e.response?.status===401){signout();return;}setError(e.response?.status===409?"Horário indisponível. Escolha outro.":e.response?.status===400?"Confira a data e o horário; não é possível remarcar para o passado.":e.response?.status===404?"A reserva não está mais pendente. Atualize sua lista.":"Não foi possível alterar a reserva.");}
  finally{setBusy(false);}
 }
 return <ExperienceShell eyebrow="Área do cliente" title="Minha conta" description="Acompanhe seus atendimentos, preferências e próximos passos.">
  <nav className="customer-tabs" aria-label="Minha conta">{[["reservas",CalendarDays,"Reservas"],["beneficios",Gift,"Fidelidade"],["perfil",UserRound,"Perfil"]].filter(([id])=>legacyBookingEnabled||id!=="beneficios").map(([id,Icon,label])=><button type="button" key={id} aria-current={section===id?"page":undefined} onClick={()=>setSection(id)}><Icon size={17}/>{label}</button>)}</nav>
  {loading&&<p role="status">Carregando sua conta…</p>}{error&&<div role="alert" className="mb-4 rounded-xl border border-red-900 p-3 text-red-200">{error}<button className="ui-secondary mt-3" onClick={load}>Tentar novamente</button></div>}{notice&&<p role="status" className="mb-4 text-green-800">{notice}</p>}
  {!loading&&section==="reservas"&&!legacyBookingEnabled&&<section className="space-y-3"><Link href="/catalogo" className="ui-primary">Pesquisar barbearias</Link>{!tenantItems.length&&<p>Você ainda não tem reservas.</p>}{tenantItems.map(a=><article key={a.id} className="rounded-xl border p-4 space-y-2"><h2 className="font-bold">{a.workspace.name} · {a.serviceName}</h2><p>{a.professionalName} · {new Date(a.startAt).toLocaleString("pt-BR",{timeZone:"America/Sao_Paulo"})}</p><p>{({PENDENTE:"Agendado",CANCELADO:"Cancelado",CONCLUIDO:"Concluído"})[a.status]}</p>{a.status==="PENDENTE"&&new Date(a.startAt)>new Date()&&<button className="ui-secondary" disabled={busy} onClick={async()=>{if(!window.confirm("Cancelar esta reserva?"))return;setBusy(true);try{await api.patch("/bookings/mine/"+a.id+"/cancel");await load();}catch{setError("Não foi possível cancelar a reserva.");}finally{setBusy(false);}}}>Cancelar reserva</button>}{a.status==="PENDENTE"&&new Date(a.startAt)>new Date()&&<TenantReschedule booking={a} onSaved={()=>{setNotice("Reserva remarcada.");load();}}/>}<Link className="ui-secondary" href={"/b/"+a.workspace.slug}>Ver barbearia</Link></article>)}</section>}
  {!loading&&section==="reservas"&&legacyBookingEnabled&&<>
   <div className="mb-5 flex flex-wrap gap-3"><Link className="ui-primary" href="/agendamento">Nova reserva</Link><button className="ui-secondary" onClick={signout}>Sair</button></div>
   {!items.length&&!error&&<p className="rounded-xl border border-stone-300 bg-white p-4 text-stone-600">Você ainda não tem reservas. Escolha um serviço para começar.</p>}
   <div className="space-y-3">{items.map(a=><article key={a.id} className="space-y-3 rounded-2xl border border-stone-300 bg-white p-4 text-stone-900">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-bold">{a.service}</h2><p className="text-sm text-stone-600">{String(a.date).slice(0,10).split("-").reverse().join("/")} · {a.time}{a.professional?` · ${a.professional}`:""}</p></div><span className="text-sm font-semibold text-[#234e39]">{({PENDENTE:"Agendado",CONCLUIDO:"Concluído",CANCELADO:"Cancelado"})[a.status]||a.status}</span></div>
    <button className="ui-secondary" onClick={()=>repeat(a)}><Repeat2 size={16}/> Reservar este serviço novamente</button>
    {a.status==="PENDENTE"&&<div className="flex flex-wrap gap-2"><button className="ui-secondary text-sm" onClick={()=>setEdit({id:a.id,mode:"reschedule",date:String(a.date).slice(0,10),time:a.time})}>Remarcar</button><button className="ui-secondary text-sm" onClick={()=>setEdit({id:a.id,mode:"cancel"})}>Cancelar reserva</button></div>}
    {edit?.id===a.id&&<form onSubmit={change} className="space-y-3 rounded-xl border border-stone-300 p-3"><p className="font-semibold">{edit.mode==="cancel"?"Confirmar cancelamento?":"Escolha a nova data e horário"}</p>{edit.mode==="reschedule"&&<><label className="block text-sm">Nova data<input className="ui-field mt-1" type="date" required value={edit.date} onChange={e=>setEdit({...edit,date:e.target.value})}/></label><label className="block text-sm">Novo horário<input className="ui-field mt-1" type="time" required value={edit.time} onChange={e=>setEdit({...edit,time:e.target.value})}/></label></>}<div className="flex flex-wrap gap-2"><button className="ui-primary" disabled={busy}>{busy?"Salvando…":"Confirmar"}</button><button type="button" className="ui-secondary" onClick={()=>setEdit(null)}>Voltar</button></div></form>}
   </article>)}</div>
  </>}
  {!loading&&section==="beneficios"&&<section className="customer-benefits"><span className="platform-eyebrow"><Gift size={16}/> FIDELIDADE</span><h2>Seu histórico de visitas</h2><p>Seus atendimentos concluídos ficam reunidos aqui. Benefícios e resgates ainda não foram configurados por esta barbearia.</p><div className="customer-visit-count"><strong>{completed.length}</strong><span>{completed.length===1?"atendimento concluído":"atendimentos concluídos"}</span></div>{latest&&<article><small>Seu último serviço</small><strong>{latest.service}</strong><button className="ui-primary" onClick={()=>repeat(latest)}>Reservar novamente</button></article>}<Link className="ui-secondary" href="/catalogo">Ver serviços</Link></section>}
  {!loading&&section==="perfil"&&<section className="customer-profile"><div className="customer-profile-mark"><UserRound size={28}/></div><h2>{profile?.name||"Cliente"}</h2><dl><div><dt>E-mail</dt><dd>{profile?.email||"—"}</dd></div><div><dt>Telefone</dt><dd>{profile?.phone||"—"}</dd></div><div><dt>Tipo de conta</dt><dd>{ownsWorkspace(profile)?"Proprietário(a) de estabelecimento":profile?.role==="ADMIN"?"Administrador":profile?.role==="BARBEIRO"?"Profissional":"Cliente"}</dd></div></dl>{ownsWorkspace(profile)&&<><p>Você também pode reservar como cliente.</p><Link className="ui-primary" href="/admin">Meu painel administrativo</Link></>}<Link className="ui-secondary" href="/conta/seguranca">Alterar senha</Link><button className="ui-secondary" onClick={signout}>Sair da conta</button></section>}
 </ExperienceShell>;
}
