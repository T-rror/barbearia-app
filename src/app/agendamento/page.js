"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import Formulario from "../components/agendamento/Formulario";

const today = () => {
 const parts=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()).map(p=>[p.type,p.value]));
 return parts.year+"-"+parts.month+"-"+parts.day;
};
export default function FormularioAgendamento(){
 const router=useRouter();
 const {register,handleSubmit,setValue,watch,formState:{errors,isSubmitting}}=useForm({defaultValues:{date:today(),time:"",service:""}});
 const [slots,setSlots]=useState([]),[state,setState]=useState("loading"),[notice,setNotice]=useState(""),[receipt,setReceipt]=useState(null);
 const seq=useRef(0);
 useEffect(()=>{
   let draft=null;try{draft=JSON.parse(sessionStorage.getItem("bookingDraft")||"null");}catch{}
   if(draft?.date>=today()&&draft.service){setValue("date",draft.date);setValue("service",draft.service);load(draft.date,draft.time);}
   else load(today());
 },[]);
 async function load(date,preferred){
   const current=++seq.current;
   setSlots([]);setValue("time","");setNotice("");setState("loading");
   if(!date||date<today()){setState("error");return;}
   try{
     const token=localStorage.getItem("token");
     const res=await fetch(process.env.NEXT_PUBLIC_API_URL+"/appointment/by-date/"+encodeURIComponent(date),{headers:token?{Authorization:"Bearer "+token}:{}});
     if(!res.ok) throw new Error("availability");
     const data=await res.json();
     const list=Array.isArray(data)?data:data.agendamentos;
     if(!Array.isArray(list)||list.some(a=>!a||typeof a.time!=="string"||!/^([01]\d|2[0-3]):[0-5]\d$/.test(a.time))) throw new Error("invalid availability response");
     const occupied=new Set(list.map(a=>a.time));
     const result=[];
     const duration=40; // legacy single-chair slot duration; server-owned schedules planned in SaaS V1
     for(let i=540;i+duration<=1080;i+=duration){
       const h=String(Math.floor(i/60)).padStart(2,"0")+":"+String(i%60).padStart(2,"0");
       if(!occupied.has(h)&&new Date(date+"T"+h+":00-03:00").getTime()>Date.now()+600000) result.push(h);
     }
     if(current===seq.current){setSlots(result);setState("ready");if(result.includes(preferred))setValue("time",preferred);}
   }catch{if(current===seq.current)setState("error");}
 }
 async function onSubmit(data){
   setNotice("");
   const token=localStorage.getItem("token");
   if(!token){sessionStorage.setItem("bookingDraft",JSON.stringify(data));router.push("/signin");return;}
   if(state!=="ready"||!slots.includes(data.time)){setNotice("Escolha um horário disponível.");return;}
   const headers={Authorization:"Bearer "+token,"Content-Type":"application/json"};
   try{
     const check=await fetch(process.env.NEXT_PUBLIC_API_URL+"/appointment/check?"+new URLSearchParams({date:data.date,time:data.time}),{headers});
     if(check.status===401){localStorage.removeItem("token");sessionStorage.setItem("bookingDraft",JSON.stringify(data));router.push("/signin");return;}
     if(!check.ok) throw new Error("check");
     const availability=await check.json();
     if(typeof availability.exists!=="boolean") throw new Error("invalid check");
     if(availability.exists){await load(data.date);setNotice("Esse horário acabou de ficar indisponível. Escolha outro.");return;}
     const res=await fetch(process.env.NEXT_PUBLIC_API_URL+"/appointment",{method:"POST",headers,body:JSON.stringify(data)});
     if(res.status===401){localStorage.removeItem("token");sessionStorage.setItem("bookingDraft",JSON.stringify(data));router.push("/signin");return;}
     if(res.status===409){await load(data.date);setNotice("Esse horário acabou de ficar indisponível. Escolha outro.");return;}
     if(!res.ok)throw new Error("booking");
     sessionStorage.removeItem('bookingDraft');setReceipt(data);
   }catch{setNotice("Não foi possível concluir o agendamento. Confira sua conexão e tente novamente.");}
 }
 return <Formulario setValue={setValue} register={register} handleSubmit={handleSubmit} errors={errors} isSubmitting={isSubmitting} verificarHorariosDisponiveis={load} horariosDisponiveis={slots} state={state} notice={notice} receipt={receipt} onSubmit={onSubmit} selection={watch()} today={today()}/>;
}
