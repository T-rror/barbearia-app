"use client";
import {useEffect,useState} from "react";
import {useParams} from "next/navigation";
import Link from "next/link";
import ExperienceShell from "../../components/ExperienceShell";
export default function PublicBarbershop(){
 const {slug}=useParams();
 const [item,setItem]=useState(null),[state,setState]=useState("loading");
 useEffect(()=>{
  const c=new AbortController();setState("loading");setItem(null);
  fetch(process.env.NEXT_PUBLIC_API_URL+"/public/barbershops/"+encodeURIComponent(slug),{signal:c.signal})
   .then(async r=>{if(r.status===404){setState("notfound");return;}if(!r.ok)throw Error("Unavailable");const d=await r.json();setItem(d);setState("ready");})
   .catch(e=>{if(e.name!=="AbortError")setState("error");});return()=>c.abort();
 },[slug]);
 return <ExperienceShell eyebrow="Perfil público" brandName={item?.name||"Barbearia"} title={item?.name||"Barbearia"} description={state==="ready"?"Conheça o espaço profissional.":"Página da barbearia"}>
  {state==="loading"&&<p role="status">Carregando perfil…</p>}
  {state==="notfound"&&<p>Este perfil não está disponível.</p>}
  {state==="error"&&<p role="alert">Não foi possível carregar o perfil. Tente novamente mais tarde.</p>}
  {state==="ready"&&<div className="rounded-xl border border-stone-700 p-4"><p className="font-semibold">Agendamentos ainda não habilitados.</p><p className="mt-2 text-sm text-stone-300">O profissional está preparando sua agenda online.</p></div>}
  <Link className="ui-secondary mt-5" href="/">Voltar ao início</Link>
 </ExperienceShell>;
}
