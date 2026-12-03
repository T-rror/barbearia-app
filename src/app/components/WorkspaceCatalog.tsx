"use client";
import {useEffect,useState} from "react";
import api from "../../lib/api";
export default function WorkspaceCatalog({workspaceId,onData=null}){
 const path="/workspaces/"+encodeURIComponent(workspaceId)+"/catalog";
 const [data,setData]=useState({services:[],professionals:[]}),[status,setStatus]=useState("loading"),[notice,setNotice]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const [name,setName]=useState(""),[price,setPrice]=useState(""),[duration,setDuration]=useState(""),[professional,setProfessional]=useState("");
 async function load(){setStatus("loading");try{const r=await api.get(path);if(!Array.isArray(r.data.services)||!Array.isArray(r.data.professionals))throw Error("Invalid catalog");setData(r.data);onData?.(r.data);setStatus("ready");}catch{setStatus("error");setError("Não foi possível carregar o catálogo deste espaço.");}}
 useEffect(()=>{load();},[workspaceId]);
 async function mutate(fn,message){if(busy)return;setBusy(true);setError("");setNotice("");try{await fn();setNotice(message);await load();}catch(e){setError(e.response?.status===404?"Espaço ou item indisponível.":e.response?.status===400?"Confira os dados informados.":"Não foi possível salvar. Tente novamente.");}finally{setBusy(false);}}
 return <section aria-label="Catálogo do estabelecimento" className="space-y-4 rounded-xl border border-stone-300 p-4">
 <h3 className="text-xl font-bold">Catálogo e equipe</h3><p className="text-sm text-stone-600">Os itens são exclusivos deste espaço. A agenda utiliza os serviços e profissionais ativos deste espaço.</p>
 {error&&<p role="alert" className="text-red-700">{error}</p>}{notice&&<p role="status" className="text-green-800">{notice}</p>}
 {status==="loading"&&<p role="status">Carregando catálogo…</p>}{status==="error"&&<button className="ui-secondary" onClick={load}>Tentar novamente</button>}
 {status==="ready"&&<>
 <form className="space-y-2" onSubmit={e=>{e.preventDefault();mutate(async()=>{await api.post(path+"/services",{name:name.trim(),priceCents:Math.round(Number(price)*100),durationMinutes:Number(duration)});setName("");setPrice("");setDuration("");},"Serviço cadastrado.");}}>
 <h4 className="font-semibold">Serviços</h4>
 <label className="block text-sm">Nome do serviço<input className="ui-field" required maxLength={120} value={name} onChange={e=>setName(e.target.value)}/></label>
 <label className="block text-sm">Preço (R$)<input className="ui-field" type="number" required min="0" max="100000" step=".01" value={price} onChange={e=>setPrice(e.target.value)}/></label>
 <label className="block text-sm">Duração (minutos)<input className="ui-field" type="number" required min="5" max="480" step="1" value={duration} onChange={e=>setDuration(e.target.value)}/></label>
 <button className="ui-primary" disabled={busy}>Cadastrar serviço</button></form>
 {!data.services.length&&<p>Nenhum serviço cadastrado.</p>}
 {data.services.map(s=><article key={s.id} className="rounded-lg border border-stone-300 p-3"><h4>{s.name}</h4><p>{(s.priceCents/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})} · {s.durationMinutes} min</p><button className="ui-secondary" disabled={busy} aria-label={(s.active?"Desativar ":"Reativar ")+s.name} onClick={()=>mutate(()=>api.patch(path+"/services/"+s.id,{active:!s.active}),"Serviço atualizado.")}>{s.active?"Desativar":"Reativar"}</button></article>)}
 <form className="space-y-2" onSubmit={e=>{e.preventDefault();mutate(async()=>{await api.post(path+"/professionals",{name:professional.trim()});setProfessional("");},"Profissional cadastrado.");}}><h4 className="font-semibold">Profissionais</h4><label className="block text-sm">Nome do profissional<input className="ui-field" required maxLength={120} value={professional} onChange={e=>setProfessional(e.target.value)}/></label><button disabled={busy} className="ui-primary">Cadastrar profissional</button></form>
 {!data.professionals.length&&<p>Nenhum profissional cadastrado.</p>}
 {data.professionals.map(p=><article key={p.id} className="rounded-lg border border-stone-300 p-3"><h4>{p.name}</h4><button className="ui-secondary" disabled={busy} aria-label={(p.active?"Desativar ":"Reativar ")+p.name} onClick={()=>mutate(()=>api.patch(path+"/professionals/"+p.id,{active:!p.active}),"Profissional atualizado.")}>{p.active?"Desativar":"Reativar"}</button></article>)}
 </>}
 </section>;
}
