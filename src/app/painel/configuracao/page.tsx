"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import ExperienceShell from "../../components/ExperienceShell";
import WorkspaceBrandEditor from "../../components/WorkspaceBrandEditor";
import TenantBookingManager from "../../components/TenantBookingManager";
import WorkspaceCatalog from "../../components/WorkspaceCatalog";
import api from "../../../lib/api";
import {isLocalMode,setActiveWorkspace} from "../../../lib/local-mode";

import {isTenantSlug} from "../../../lib/tenant-host.cjs";
const normalize=v=>v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
export default function Setup(){
 const router=useRouter();
 const [dirtyBrands,setDirtyBrands]=useState({}),[catalogs,setCatalogs]=useState({}),[items,setItems]=useState([]),[selectedId,setSelectedId]=useState(""),[creating,setCreating]=useState(false),[name,setName]=useState(""),[slug,setSlug]=useState(""),[origin,setOrigin]=useState(""),[state,setState]=useState("loading"),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 async function load(preferredId=selectedId){
  setState("loading");setError("");
  try{const {data}=await api.get("/workspaces/mine");if(!Array.isArray(data))throw Error("Invalid response");setItems(data);const selected=data.find(w=>w.id===preferredId)||data[0];setSelectedId(selected?.id||"");if(selected&&isLocalMode)setActiveWorkspace(selected.slug);setState("ready");}
  catch(e){if(e.response?.status===401){setItems([]);setSelectedId("");localStorage.removeItem("token");sessionStorage.removeItem("bookingDraft");router.replace("/comece");return;}setError(e.response?.status===404?"O servidor ainda não disponibiliza espaços.":!e.response?"Não foi possível conectar ao serviço.":"Não foi possível carregar seus espaços.");setState("error");}
 }
 useEffect(()=>{setOrigin(window.location.origin);if(!localStorage.getItem("token")){router.replace("/comece");return;}load();},[]);
 function selectWorkspace(id){if(dirtyBrands[selectedId]&&!window.confirm("Você tem alterações de identidade não salvas. Descartar e trocar de estabelecimento?"))return;setDirtyBrands(prev=>({...prev,[selectedId]:false}));const item=items.find(w=>w.id===id);if(!item)return;setSelectedId(id);setCreating(false);setError("");setNotice("");if(isLocalMode)setActiveWorkspace(item.slug);}
 async function action(fn,success){if(busy)return;setBusy(true);setError("");setNotice("");try{const preferred=await fn();setNotice(success);await load(typeof preferred==="string"?preferred:selectedId);}catch(e){if(e.response?.status===401){localStorage.removeItem("token");router.replace("/comece");return;}if(e.response?.status===404){await load(selectedId);setError("Este espaço não está mais disponível.");return;}setError(e.response?.status===409?"Este endereço já está em uso. Escolha outro.":e.response?.status===400?"Confira o nome e o endereço do link.":e.response?.status===404?"O serviço ainda não oferece esta operação.":!e.response?"Não foi possível conectar ao serviço.":"Não foi possível salvar. Tente novamente.");}finally{setBusy(false);}}
 return <ExperienceShell wide variant="professional" eyebrow="Meu espaço" title="Configure sua barbearia" description="Prepare o perfil, personalize sua identidade e publique um link para seus clientes.">
  {state==="loading"&&<p role="status">Carregando espaços…</p>}{error&&<p role="alert" className="mb-4 text-red-700">{error}</p>}{notice&&<p role="status" className="mb-4 text-green-800">{notice}</p>}{state==="error"&&<button className="ui-secondary" onClick={()=>load()}>Tentar novamente</button>}
  {state==="ready"&&<div className="space-y-7">
   <div className="setup-steps"><span data-current={!items.length}>01 Espaço</span><span data-current={items.some(w=>w.id===selectedId&&w.status==="DRAFT")}>02 Identidade</span><span data-current={items.some(w=>w.id===selectedId&&w.status==="PUBLISHED")}>03 Publicação</span></div>
   {items.length>0&&<div className="space-y-3 rounded-2xl border border-stone-300 bg-white p-5 text-stone-900"><label className="block text-sm font-semibold">Estabelecimento ativo<select className="ui-field mt-2" value={selectedId} disabled={busy} onChange={e=>selectWorkspace(e.target.value)}>{items.map(w=><option key={w.id} value={w.id}>{w.name} · {w.slug} · {({DRAFT:"Rascunho",PUBLISHED:"Publicado",SUSPENDED:"Suspenso"})[w.status]||w.status}</option>)}</select></label><button type="button" className="ui-secondary" disabled={busy} onClick={()=>{setCreating(v=>!v);setError("");setNotice("");}}>{creating?"Cancelar novo espaço":"Adicionar estabelecimento"}</button></div>}
   {(!items.length||creating)&&<form className="space-y-4 rounded-2xl border border-stone-300 bg-white p-5" onSubmit={e=>{e.preventDefault();if(!isTenantSlug(slug)){setError("Endereço inválido ou reservado. Escolha outro.");return;}action(async()=>{const {data}=await api.post("/workspaces",{name:name.trim(),slug});setName("");setSlug("");setCreating(false);return data.id;},"Espaço criado. Agora personalize a identidade e publique o perfil.");}}>
    <div><h2 className="text-xl font-bold">Crie seu espaço</h2><p className="mt-1 text-sm text-stone-600">O nome e o link poderão ser compartilhados com seus clientes.</p></div>
    <label className="block text-sm">Nome da barbearia<input className="ui-field mt-2" required minLength={2} maxLength={120} value={name} onChange={e=>{const next=e.target.value;setName(next);if(!slug||slug===normalize(name))setSlug(normalize(next).slice(0,60));}}/></label>
    <label className="block text-sm">Endereço do link<input className="ui-field mt-2" required minLength={3} maxLength={60} pattern="[a-z0-9]+(-[a-z0-9]+)*" value={slug} onChange={e=>setSlug(e.target.value)}/></label>
    <p className="break-all text-xs text-stone-600">{origin}/b/{slug||"sua-barbearia"}</p><button className="ui-primary w-full" disabled={busy}>{busy?"Criando…":"Criar espaço"}</button>
   </form>}
   {items.filter(w=>w.id===selectedId&&!creating).map(w=><article key={w.id} className="workspace-setup-panel">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><span className="platform-eyebrow">{w.status==="PUBLISHED"?"PERFIL PUBLICADO":w.status==="SUSPENDED"?"SUSPENSO":"RASCUNHO"}</span><h2 className="mt-2 text-2xl font-bold">{w.name}</h2></div><span className="rounded-full border border-stone-300 px-3 py-1 text-sm">{w.status==="PUBLISHED"?"Visível para clientes":w.status==="SUSPENDED"?"Indisponível":"Em preparação"}</span></div>
    {w.status==="SUSPENDED"?<p role="status">Este espaço está suspenso. As operações estão indisponíveis.</p>:<>
    <Link className="ui-primary" href={"/admin?workspace="+encodeURIComponent(w.id)}>Meu painel · Agenda e financeiro</Link>
    <nav className="workspace-setup-nav" aria-label="Seções da configuração"><a href="#editor-identidade">Identidade visual</a><a href="#editor-galeria">Galeria</a><a href="#editor-catalogo">Serviços e equipe</a><a href="#editor-publicacao">Publicação</a></nav>
    <WorkspaceBrandEditor key={w.id} initial={w} workspaceId={w.id} catalog={catalogs[w.id]} onDirty={dirty=>setDirtyBrands(prev=>({...prev,[w.id]:dirty}))} bookingEnabled={w.status==="PUBLISHED"&&(isLocalMode||w.bookingEnabled)&&((catalogs[w.id]?.services||w.services||[]).some(s=>s.active!==false))&&((catalogs[w.id]?.professionals||w.professionals||[]).some(p=>p.active!==false))} onSaved={brand=>setItems(prev=>prev.map(item=>item.id===w.id?{...item,name:brand.name,brand}:item))}/>
    {!isLocalMode&&<><WorkspaceCatalog key={w.id} workspaceId={w.id} onData={data=>setCatalogs(prev=>({...prev,[w.id]:data}))}/><TenantBookingManager key={w.id} workspace={w} onSaved={settings=>setItems(prev=>prev.map(item=>item.id===w.id?{...item,...settings}:item))}/></>}
    <div id="editor-publicacao" className="flex flex-wrap gap-2">{isLocalMode?<Link href="/admin/catalogo" className="ui-secondary">Gerenciar serviços e equipe</Link>:null}{w.status==="DRAFT"&&<button className="ui-primary" disabled={busy||dirtyBrands[w.id]} onClick={()=>action(()=>api.patch("/workspaces/"+w.id+"/publish"),"Perfil publicado.")}>Publicar perfil</button>}{w.status==="DRAFT"&&dirtyBrands[w.id]&&<p className="text-sm">Salve a identidade antes de publicar.</p>}</div>
    {w.status==="PUBLISHED"&&<><label className="block text-sm font-semibold">Link do perfil<input className="ui-field mt-2" readOnly value={origin+"/b/"+w.slug} onFocus={e=>e.target.select()}/></label><div className="flex flex-wrap gap-2"><button className="ui-secondary" onClick={async()=>{try{await navigator.clipboard.writeText(origin+"/b/"+w.slug);setNotice("Link copiado.");}catch{setNotice("Selecione o endereço para copiar.");}}}>Copiar link</button>{!isLocalMode&&<a className="ui-secondary" href={"https://wa.me/?text="+encodeURIComponent(origin+"/b/"+w.slug)} target="_blank" rel="noopener noreferrer">Compartilhar</a>}<Link className="ui-primary" href={"/b/"+w.slug}>Ver perfil público</Link></div><p className="text-sm text-stone-600">{isLocalMode?"Perfil e reservas simulados neste navegador.":w.bookingEnabled?"O perfil está publicado. Agenda do piloto habilitada.":"O perfil está publicado. Reservas desativadas."}</p></>}
    </>}
   </article>)}
   <div className="flex flex-wrap gap-3"><Link className="ui-primary" href="/admin">Abrir agenda e painel</Link><Link className="ui-secondary" href="/conta/seguranca">Alterar senha</Link><button className="ui-secondary" onClick={()=>{localStorage.removeItem("token");sessionStorage.removeItem("bookingDraft");router.replace("/comece");}}>Sair</button></div>
  </div>}
 </ExperienceShell>;
}
