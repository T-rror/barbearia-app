"use client";
import {useEffect,useRef,useState,type FormEvent} from "react";
import Link from "next/link";
import ExperienceShell from "../components/ExperienceShell";
import api from "../../lib/api";
import { legacyBookingEnabled } from "../../lib/booking-policy";
export default function Catalog(){return legacyBookingEnabled?<LegacyCatalog/>:<BarbershopSearch/>;}
function LegacyCatalog(){
 const [data,setData]=useState({services:[],professionals:[]}),[status,setStatus]=useState("loading");
 async function load(){
  setStatus("loading");try{
   const [s,p]=await Promise.all([api.get("/catalog/services"),api.get("/catalog/professionals")]);
   if(!Array.isArray(s.data)||!Array.isArray(p.data))throw Error("Invalid catalog");
   setData({services:s.data,professionals:p.data});setStatus("ready");
  }catch{setStatus("error");}
 }
 useEffect(()=>{load();},[]);
 return <ExperienceShell eyebrow="Nossa barbearia" title="Serviços e profissionais" description="Conheça os serviços cadastrados e os profissionais disponíveis na barbearia.">
  {status==="loading"&&<p role="status">Consultando catálogo…</p>}
  {status==="error"&&<div role="alert" className="space-y-3"><p>Não foi possível consultar o catálogo.</p><button onClick={load} className="ui-secondary">Tentar novamente</button></div>}
  {status==="ready"&&<div className="space-y-6"><section><h2 className="mb-3 font-bold text-xl">Serviços</h2>
   {!data.services.length&&<p className="text-stone-300">Nenhum serviço cadastrado ainda.</p>}
   <div className="space-y-3">{data.services.map(s=><article key={s.id} className="rounded-xl border border-stone-700 p-4"><div className="flex flex-wrap justify-between gap-2"><h3 className="font-bold">{s.name}</h3><p className="font-semibold text-[#eab77a]">{(s.priceCents/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</p></div><p className="mt-2 text-sm text-stone-300">{s.durationMinutes} minutos</p></article>)}</div>
  </section><section><h2 className="mb-3 font-bold text-xl">Equipe</h2>{!data.professionals.length&&<p className="text-stone-300">Nenhum profissional cadastrado ainda.</p>}<div className="grid gap-3 sm:grid-cols-2">{data.professionals.map(p=><article key={p.id} className="rounded-xl border border-stone-700 p-4"><h3 className="font-bold">{p.name}</h3></article>)}</div></section>
  <p className="text-sm text-stone-300">A reserva individual por profissional ainda não está disponível.</p>{legacyBookingEnabled ? <Link href="/agendamento" className="ui-primary">Consultar horários</Link> : <p role="status">Agendamentos ainda não habilitados.</p>}</div>}
 </ExperienceShell>;
}

interface PublicBarbershop {name:string;slug:string;bookingEnabled:boolean}
function BarbershopSearch(){
 const [query,setQuery]=useState(""),[items,setItems]=useState<PublicBarbershop[]>([]),[state,setState]=useState("idle"),[error,setError]=useState("");
 const seq=useRef(0);
 async function search(event:FormEvent<HTMLFormElement>){
   event.preventDefault();const q=query.trim(),current=++seq.current;setItems([]);setError("");
   if(q.length<2||q.length>80||/[%_\\]/.test(q)){setState("error");setError("Digite de 2 a 80 caracteres válidos.");return;}
   setState("loading");
   try{
     const {data}=await api.get("/public/barbershops",{params:{q}});
     if(!Array.isArray(data)||data.some(item=>typeof item?.name!=="string"||typeof item?.slug!=="string"||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)||typeof item?.bookingEnabled!=="boolean"))throw Error("invalid search response");
     if(current===seq.current){setItems(data);setState("ready");}
   }catch{if(current===seq.current){setState("error");setError("Não foi possível pesquisar. Tente novamente.");}}
 }
 return <ExperienceShell eyebrow="Encontre seu espaço" title="Pesquisar barbearias" description="Busque pelo nome ou endereço e conheça os serviços do estabelecimento.">
   <form onSubmit={search} className="space-y-3">
     <label htmlFor="barbershop-search" className="block text-sm font-semibold">Nome ou endereço da barbearia</label>
     <input id="barbershop-search" type="search" className="ui-field" value={query} minLength={2} maxLength={80} required onChange={e=>{seq.current++;setQuery(e.target.value);setItems([]);setState("idle");setError("");}}/>
     <button className="ui-primary" type="submit" disabled={state==="loading"}>{state==="loading"?"Pesquisando…":"Pesquisar"}</button>
   </form>
   <p role="status" className="mt-4 text-sm text-stone-300">A disponibilidade de reservas depende de cada estabelecimento.</p>
   {state==="loading"&&<p role="status">Consultando barbearias…</p>}
   {error&&<p role="alert" className="text-red-300">{error}</p>}
   {state==="ready"&&<section aria-label="Resultados da pesquisa" className="mt-4 space-y-3">
     {!items.length&&<p>Nenhuma barbearia encontrada.</p>}
     {items.map(item=><article key={item.slug} className="rounded-xl border border-stone-700 p-4"><h2 className="text-xl font-bold">{item.name}</h2><p className="text-sm text-stone-300">{item.bookingEnabled?"Agendamento disponível":"Agendamento indisponível"}</p><Link href={"/b/"+encodeURIComponent(item.slug)} className="ui-secondary mt-3">Ver perfil de {item.name}</Link></article>)}
   </section>}
 </ExperienceShell>;
}
