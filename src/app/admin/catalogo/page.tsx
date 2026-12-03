"use client";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import api from "../../../lib/api";
import { legacyBookingEnabled } from "../../../lib/booking-policy";
import ExperienceShell from "../../components/ExperienceShell";
import { isLocalMode } from "../../../lib/local-mode";

export default function CatalogAdmin(){return legacyBookingEnabled?<LegacyAdminCatalog/>:<main className="p-6"><h1>Catálogo legado indisponível</h1><p>Gerencie o catálogo pelo portal do estabelecimento.</p><a className="ui-primary" href="/painel/configuracao">Abrir meu espaço</a></main>;}
function LegacyAdminCatalog(){
 const router=useRouter();
 const [role,setRole]=useState(""),[services,setServices]=useState([]),[professionals,setProfessionals]=useState([]),[state,setState]=useState("loading"),[notice,setNotice]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const [service,setService]=useState({name:"",price:"",duration:""}),[professional,setProfessional]=useState("");
 async function load(){
  setState("loading");setError("");
  try{
    const me=await api.get("/auth/me");
    if(!["ADMIN","BARBEIRO"].includes(me.data.role)){router.replace("/signin");return;}
    setRole(me.data.role);
    const [s,p]=await Promise.all([api.get("/catalog/admin/services"),api.get("/catalog/admin/professionals")]);
    if(!Array.isArray(s.data)||!Array.isArray(p.data))throw Error("Invalid response");
    setServices(s.data);setProfessionals(p.data);setState("ready");
  }catch(e){if(e.response?.status===401){localStorage.removeItem("token");router.replace("/signin");return;}setState("error");setError("Não foi possível carregar o catálogo.");}
 }
 useEffect(()=>{if(!localStorage.getItem("token")){router.replace("/signin");return;}load();},[]);
 async function mutate(fn,message){
   if(busy||role!=="ADMIN")return;setBusy(true);setError("");setNotice("");
   try{await fn();setNotice(message);await load();}
   catch(e){if(e.response?.status===401){localStorage.removeItem("token");router.replace("/signin");return;}setError("Não foi possível salvar. Verifique os dados e tente novamente.");}
   finally{setBusy(false);}
 }
 return <ExperienceShell variant="professional" eyebrow="Administração" title="Gerenciar catálogo" description={isLocalMode?"Cadastre serviços e profissionais fictícios para experimentar a jornada local.":"Cadastre os serviços, valores e profissionais da barbearia."}>
  <Link href="/admin" className="ui-secondary mb-5">Voltar à agenda</Link>
  {state==="loading"&&<p role="status">Carregando catálogo…</p>}
  {error&&<p role="alert" className="my-3 text-red-300">{error}</p>}
  {notice&&<p role="status" className="my-3 text-green-200">{notice}</p>}
  {state==="error"&&<button onClick={load} className="ui-secondary">Tentar novamente</button>}
  {state==="ready"&&<div className="space-y-7">
    <section className="space-y-3"><h2 className="text-xl font-bold">Serviços</h2>
    {role==="ADMIN"&&<form className="space-y-3 rounded-xl border border-stone-700 p-4" onSubmit={e=>{e.preventDefault();mutate(async()=>{await api.post("/catalog/services",{name:service.name,priceCents:Math.round(Number(service.price)*100),durationMinutes:Number(service.duration)});setService({name:"",price:"",duration:""});},isLocalMode?"Serviço simulado cadastrado.":"Serviço cadastrado.");}}>
     <label className="block text-sm">Nome do serviço<input className="ui-field mt-1" required maxLength={120} value={service.name} onChange={e=>setService({...service,name:e.target.value})}/></label>
     <label className="block text-sm">Preço (R$)<input className="ui-field mt-1" type="number" min="0" max="100000" step=".01" required value={service.price} onChange={e=>setService({...service,price:e.target.value})}/></label>
     <label className="block text-sm">Duração (minutos)<input className="ui-field mt-1" type="number" min="5" max="480" step="1" required value={service.duration} onChange={e=>setService({...service,duration:e.target.value})}/></label>
     <button disabled={busy} className="ui-primary w-full">Cadastrar serviço</button>
    </form>}
    {!services.length&&<p className="text-stone-300">Nenhum serviço cadastrado.</p>}
    {services.map(s=><article key={s.id} className="rounded-xl border border-stone-700 p-3"><h3 className="font-bold">{s.name}</h3><p className="text-sm text-stone-300">{(s.priceCents/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})} · {s.durationMinutes} min · {s.active?"Ativo":"Inativo"}</p>{role==="ADMIN"&&<button disabled={busy} className="ui-secondary mt-2 text-sm" onClick={()=>mutate(()=>api.patch("/catalog/services/"+s.id,{active:!s.active}),isLocalMode?"Serviço simulado atualizado.":"Serviço atualizado.")}>{s.active?"Desativar":"Reativar"}</button>}</article>)}
    </section>
    <section className="space-y-3"><h2 className="text-xl font-bold">Profissionais</h2>
    {role==="ADMIN"&&<form className="space-y-3 rounded-xl border border-stone-700 p-4" onSubmit={e=>{e.preventDefault();mutate(async()=>{await api.post("/catalog/professionals",{name:professional});setProfessional("");},isLocalMode?"Profissional simulado cadastrado.":"Profissional cadastrado.");}}><label className="block text-sm">Nome do profissional<input className="ui-field mt-1" required maxLength={120} value={professional} onChange={e=>setProfessional(e.target.value)}/></label><button disabled={busy} className="ui-primary w-full">Cadastrar profissional</button></form>}
    {!professionals.length&&<p className="text-stone-300">Nenhum profissional cadastrado.</p>}
    {professionals.map(p=><article key={p.id} className="rounded-xl border border-stone-700 p-3"><h3 className="font-bold">{p.name}</h3><p className="text-sm text-stone-300">{p.active?"Ativo":"Inativo"}</p>{role==="ADMIN"&&<button disabled={busy} className="ui-secondary mt-2 text-sm" onClick={()=>mutate(()=>api.patch("/catalog/professionals/"+p.id,{active:!p.active}),isLocalMode?"Profissional simulado atualizado.":"Profissional atualizado.")}>{p.active?"Desativar":"Reativar"}</button>}</article>)}
    </section>
  </div>}
 </ExperienceShell>;
}
