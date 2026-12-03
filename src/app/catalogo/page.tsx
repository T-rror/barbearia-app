"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import ExperienceShell from "../components/ExperienceShell";
import api from "../../lib/api";
import { legacyBookingEnabled } from "../../lib/booking-policy";
export default function Catalog(){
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
