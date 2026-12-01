"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import ExperienceShell from "../components/ExperienceShell";
import api from "../../lib/api";

export default function MyBookings(){
 const router=useRouter();
 const [items,setItems]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[notice,setNotice]=useState(""),[edit,setEdit]=useState(null),[busy,setBusy]=useState(false);
 const signout=()=>{localStorage.removeItem("token");sessionStorage.removeItem("bookingDraft");router.replace("/signin");};
 async function load(){
  setLoading(true);setError("");
  try{const res=await api.get("/appointment/mine");if(!Array.isArray(res.data))throw Error("Invalid response");setItems(res.data);}
  catch(e){if(e.response?.status===401){signout();return;}setError("Não foi possível carregar suas reservas. Tente novamente.");}
  finally{setLoading(false);}
 }
 useEffect(()=>{if(!localStorage.getItem("token")){router.replace("/signin");return;}load();},[]);
 async function change(e){
  e.preventDefault();if(busy)return;setBusy(true);setError("");setNotice("");
  try{await api.patch("/appointment/mine/"+encodeURIComponent(edit.id)+"/"+(edit.mode==="cancel"?"cancel":"reschedule"),edit.mode==="cancel"?{}:{date:edit.date,time:edit.time});setNotice(edit.mode==="cancel"?"Agendamento cancelado.":"Agendamento remarcado.");setEdit(null);await load();}
  catch(e){if(e.response?.status===401){signout();return;}setError(e.response?.status===409?"Horário indisponível. Escolha outro.":"Não foi possível alterar a reserva.");}
  finally{setBusy(false);}
 }
 return <ExperienceShell eyebrow="Área do cliente" title="Meus agendamentos" description="Consulte suas reservas e organize seus próximos atendimentos.">
  <div className="mb-6 flex flex-wrap gap-3"><Link className="ui-primary" href="/agendamento">Nova reserva</Link><button className="ui-secondary" onClick={signout}>Sair</button></div>
  {loading&&<p role="status">Carregando reservas…</p>}
  {error&&<div role="alert" className="mb-4 rounded-xl border border-red-900 p-3 text-red-200">{error}<button className="ui-secondary mt-3" onClick={load}>Atualizar reservas</button></div>}
  {notice&&<p role="status" className="mb-4 text-green-200">{notice}</p>}
  {!loading&&!error&&!items.length&&<p className="rounded-xl border border-stone-700 p-4 text-stone-300">Você ainda não tem agendamentos.</p>}
  <div className="space-y-3">{items.map(a=><article key={a.id} className="space-y-3 rounded-2xl border border-stone-700 bg-[#10100f] p-4">
    <h2 className="font-bold">{a.service}</h2><p className="text-sm text-stone-300">{String(a.date).slice(0,10).split("-").reverse().join("/")} · {a.time}</p><p className="text-sm font-semibold text-[#eab77a]">{({PENDENTE:"Pendente",CONCLUIDO:"Concluído",CANCELADO:"Cancelado"})[a.status]||a.status}</p>
    {a.status==="PENDENTE"&&<div className="flex flex-wrap gap-2"><button className="ui-secondary text-sm" onClick={()=>setEdit({id:a.id,mode:"reschedule",date:String(a.date).slice(0,10),time:a.time})}>Remarcar</button><button className="ui-secondary text-sm" onClick={()=>setEdit({id:a.id,mode:"cancel"})}>Cancelar reserva</button></div>}
    {edit?.id===a.id&&<form onSubmit={change} className="space-y-3 rounded-xl border border-stone-600 p-3">
      <p className="font-semibold">{edit.mode==="cancel"?"Confirmar cancelamento?":"Escolha a nova data e horário"}</p>
      {edit.mode==="reschedule"&&<><label className="block text-sm">Nova data<input className="ui-field mt-1" type="date" required value={edit.date} onChange={e=>setEdit({...edit,date:e.target.value})}/></label><label className="block text-sm">Novo horário<input className="ui-field mt-1" type="time" required value={edit.time} onChange={e=>setEdit({...edit,time:e.target.value})}/></label></>}
      <div className="flex flex-wrap gap-2"><button className="ui-primary" disabled={busy}>{busy?"Salvando…":"Confirmar"}</button><button type="button" className="ui-secondary" onClick={()=>setEdit(null)}>Voltar</button></div>
    </form>}
  </article>)}</div>
 </ExperienceShell>;
}
