"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import ExperienceShell from "../../components/ExperienceShell";
import api from "../../../lib/api";
export default function Setup(){
 const router=useRouter();
 const [items,setItems]=useState([]),[name,setName]=useState(""),[slug,setSlug]=useState(""),[origin,setOrigin]=useState(""),[state,setState]=useState("loading"),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 async function load(){
   setState("loading");try{const r=await api.get("/workspaces/mine");if(!Array.isArray(r.data))throw Error("Invalid response");setItems(r.data);setState("ready");}
   catch(e){if(e.response?.status===401){localStorage.removeItem("token");router.replace("/comece");return;}setError(e.response?.status===404?"O servidor ainda não disponibiliza a criação de barbearias.":!e.response?"Não foi possível conectar ao servidor.":"Não foi possível carregar seus espaços.");setState("error");}
 }
 useEffect(()=>{setOrigin(window.location.origin);if(!localStorage.getItem("token")){router.replace("/comece");return;}load();},[]);
 async function action(fn){if(busy)return;setBusy(true);setError("");setNotice("");try{await fn();await load();}catch(e){if(e.response?.status===401){localStorage.removeItem("token");router.replace("/comece");return;}setError(e.response?.status===409?"Este endereço já está em uso. Escolha outro.":e.response?.status===400?"Confira o nome e o endereço do link (letras minúsculas, números e hífens).":e.response?.status===404?"O servidor ainda não disponibiliza esta operação.":!e.response?"Não foi possível conectar ao servidor.":"Não foi possível salvar. Tente novamente.");}finally{setBusy(false);}}
 const normalize=v=>v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
 return <ExperienceShell variant="professional" eyebrow="Meu espaço" title="Configure sua barbearia" description="Crie um endereço público para seu negócio. A agenda será habilitada após a configuração e validação dos horários.">
  {state==="loading"&&<p role="status">Carregando espaços…</p>}
  {error&&<p role="alert" className="mb-4 text-red-300">{error}</p>}
  {notice&&<p role="status" className="mb-4 text-green-200">{notice}</p>}
  {state==="error"&&<button className="ui-secondary" onClick={load}>Tentar novamente</button>}
  {state==="ready"&&<div className="space-y-6"><div className="setup-steps"><span>01 Conta</span><span data-current={items.length===0}>02 Espaço</span><span data-current={items.some(w=>w.status==="DRAFT")}>03 Publicação</span><span data-current={items.some(w=>w.status==="PUBLISHED")}>04 Compartilhar</span></div><div className="setup-demo-link"><h2 className="font-semibold">Prepare a identidade da sua marca</h2><p>Experimente temas, serviços e composição antes de publicar. O editor ainda é demonstrativo.</p><Link className="ui-secondary" href="/painel/demo">Abrir painel de demonstração</Link></div>
   <form className="space-y-4 rounded-2xl border border-stone-700 p-4" onSubmit={e=>{e.preventDefault();action(async()=>{await api.post("/workspaces",{name:name.trim(),slug});setName("");setSlug("");});}}>
    <h2 className="text-xl font-bold">Novo espaço</h2>
    <label className="block text-sm">Nome da barbearia<input className="ui-field mt-2" required minLength={2} maxLength={120} value={name} onChange={e=>{setName(e.target.value);if(!slug||slug===normalize(name))setSlug(normalize(e.target.value).slice(0,60));}}/></label>
    <label className="block text-sm">Endereço do link<input className="ui-field mt-2" required minLength={3} maxLength={60} pattern="[a-z0-9]+(-[a-z0-9]+)*" value={slug} onChange={e=>setSlug(e.target.value)}/></label>
    <p className="break-all text-xs text-stone-300">{origin}/b/{slug||"sua-barbearia"}</p>
    <button className="ui-primary w-full" disabled={busy}>Criar espaço</button>
   </form>
   {items.map(w=><article key={w.id} className="space-y-4 rounded-2xl border border-stone-700 bg-[#10100f] p-4">
    <h2 className="text-xl font-bold">{w.name}</h2><p className="text-sm text-[#eab77a]">{w.status==="DRAFT"?"Rascunho":w.status==="PUBLISHED"?"Perfil publicado":"Suspenso"}</p>
    {w.status==="DRAFT"&&<><p className="text-sm text-stone-300">O perfil público exibe apenas nome e identificação do negócio. Agendamentos ainda não estão habilitados.</p><button className="ui-primary" disabled={busy} onClick={()=>action(()=>api.patch("/workspaces/"+w.id+"/publish"))}>Publicar perfil</button></>}
    {w.status==="PUBLISHED"&&<><label className="block text-sm">Link público<input className="ui-field mt-2" readOnly value={origin+"/b/"+w.slug} onFocus={e=>e.target.select()}/></label>
    <div className="flex flex-wrap gap-2"><button className="ui-secondary" onClick={async()=>{try{await navigator.clipboard.writeText(origin+"/b/"+w.slug);setNotice("Link copiado.");}catch{setNotice("Selecione o endereço acima para copiar.");}}}>Copiar link</button><a className="ui-secondary" href={"https://wa.me/?text="+encodeURIComponent(origin+"/b/"+w.slug)} target="_blank" rel="noopener noreferrer">Compartilhar no WhatsApp</a><Link className="ui-primary" href={"/b/"+w.slug}>Abrir página pública</Link></div><p className="text-sm text-stone-300">Agendamentos ainda não habilitados.</p></>}
   </article>)}
   <button className="ui-secondary" onClick={()=>{localStorage.removeItem("token");sessionStorage.removeItem("bookingDraft");router.replace("/comece");}}>Sair</button>
  </div>}
 </ExperienceShell>;
}
