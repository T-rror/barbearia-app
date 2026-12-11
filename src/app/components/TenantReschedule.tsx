"use client";
import {useState,useEffect,useRef} from "react";
import api from "../../lib/api";
const today=()=>new Date(Date.now()-3*3600000).toISOString().slice(0,10);
export default function TenantReschedule({booking,onSaved}){
 const [open,setOpen]=useState(false),[date,setDate]=useState(today),[slots,setSlots]=useState<string[]>([]),[time,setTime]=useState(""),[busy,setBusy]=useState(false),[loading,setLoading]=useState(false),[error,setError]=useState("");
 const seq=useRef(0);
 async function load(){const n=++seq.current;setLoading(true);setSlots([]);setTime("");try{const r=await api.get("/public/barbershops/"+encodeURIComponent(booking.workspace.slug)+"/availability",{params:{serviceId:booking.serviceId,professionalId:booking.professionalId,date}});if(n===seq.current)setSlots(r.data.slots);}catch{if(n===seq.current)setError("Não foi possível consultar os horários.");}finally{if(n===seq.current)setLoading(false);}}
 useEffect(()=>{if(open){setError("");load();}return()=>{seq.current++;};},[open,date]);
 async function save(e){e.preventDefault();if(busy||loading||!slots.includes(time))return;setBusy(true);setError("");try{await api.patch("/bookings/mine/"+booking.id+"/reschedule",{date,time});setOpen(false);onSaved();}catch(e){setError(e.response?.status===409?"Horário indisponível. Escolha outro.":"Não foi possível remarcar.");await load();}finally{setBusy(false);}}
 return <div>{!open?<button type="button" className="ui-secondary" onClick={()=>setOpen(true)}>Remarcar</button>:<form onSubmit={save} className="space-y-3 border rounded-xl p-3"><label className="block">Nova data<input type="date" className="ui-field" min={today()} value={date} disabled={busy} onChange={e=>setDate(e.target.value)} required/></label><label className="block">Novo horário<select className="ui-field" value={time} disabled={busy||loading} onChange={e=>setTime(e.target.value)} required><option value="">{loading?"Consultando…":"Escolha um horário"}</option>{slots.map(t=><option key={t}>{t}</option>)}</select></label>{!loading&&!slots.length&&<p>Sem horários disponíveis.</p>}{error&&<p role="alert">{error}</p>}<button className="ui-primary" disabled={busy||loading||!slots.includes(time)}>Confirmar remarcação</button><button type="button" className="ui-secondary" disabled={busy} onClick={()=>setOpen(false)}>Voltar</button></form>}</div>;
}
