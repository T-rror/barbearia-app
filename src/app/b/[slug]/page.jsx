"use client";
import {useEffect,useState} from "react";
import {useParams} from "next/navigation";
import Link from "next/link";
import {Scissors,CalendarDays,ArrowLeft,Clock3,ShieldCheck} from "lucide-react";
export default function PublicBarbershop(){
 const {slug}=useParams();
 const [item,setItem]=useState(null),[state,setState]=useState("loading");
 useEffect(()=>{
  const c=new AbortController();setState("loading");setItem(null);
  fetch(process.env.NEXT_PUBLIC_API_URL+"/public/barbershops/"+encodeURIComponent(slug),{signal:c.signal})
   .then(async r=>{if(r.status===404){setState("notfound");return;}if(!r.ok)throw Error("Unavailable");const d=await r.json();setItem(d);setState("ready");})
   .catch(e=>{if(e.name!=="AbortError")setState("error");});return()=>c.abort();
 },[slug]);
 return <main className="tenant-public"><header className="tenant-public-nav"><span><Scissors size={22}/><b>{item?.name||"Barbearia"}</b></span><Link href="/"><ArrowLeft size={16}/> Início</Link></header><section className="tenant-public-hero"><div className="tenant-public-art" aria-hidden="true"><Scissors size={90} strokeWidth={.6}/></div><div><span className="platform-eyebrow">ESPAÇO PROFISSIONAL</span><h1>{item?.name||"Barbearia"}</h1><p>Seu momento de cuidado começa aqui.</p></div></section><section className="tenant-public-content">
  {state==="loading"&&<p role="status">Carregando perfil…</p>}
  {state==="notfound"&&<p>Este perfil não está disponível.</p>}
  {state==="error"&&<p role="alert">Não foi possível carregar o perfil. Tente novamente mais tarde.</p>}
  {state==="ready"&&<><div className="tenant-public-card"><CalendarDays size={24}/><div><h2>Seu próximo atendimento</h2><p className="font-semibold">Agendamentos ainda não habilitados.</p><p>O profissional está preparando sua agenda online.</p></div></div><div className="tenant-public-card"><Clock3 size={24}/><div><h2>Serviços e horários</h2><p>O estabelecimento ainda não disponibilizou seu catálogo nesta página.</p></div></div></>}
  <Link className="tenant-public-back" href="/">Voltar ao início</Link><p className="tenant-public-footer"><ShieldCheck size={15}/> Perfil do estabelecimento · sem reservas nesta página</p></section></main>;
}
