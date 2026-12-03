// @ts-nocheck -- migrated to TypeScript; detailed typing is staged per module.
"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import Formulario from "../components/agendamento/Formulario";
import api from "../../lib/api";
import { isLocalMode, setActiveWorkspace, getLocalModeInfo } from "../../lib/local-mode";
import { legacyBookingEnabled } from "../../lib/booking-policy";
import ExperienceShell from "../components/ExperienceShell";
import Link from "next/link";

const today = () => {
 const parts=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()).map(p=>[p.type,p.value]));
 return parts.year+"-"+parts.month+"-"+parts.day;
};
export default function FormularioAgendamento(){
 const router=useRouter();
 const {register,handleSubmit,setValue,watch,formState:{errors,isSubmitting}}=useForm({defaultValues:{date:today(),time:"",service:"",professional:""}});
 const [slots,setSlots]=useState([]),[catalog,setCatalog]=useState([]),[professionals,setProfessionals]=useState([]),[state,setState]=useState("loading"),[notice,setNotice]=useState(""),[receipt,setReceipt]=useState(null);
 const seq=useRef(0);
 const blocked=useRef(true);
 const [gate,setGate]=useState("checking");
 useEffect(()=>{
   const requestedWorkspace=new URLSearchParams(window.location.search).get("workspace");
   let draft=null;try{draft=JSON.parse(sessionStorage.getItem("bookingDraft")||"null");}catch{}
   if(requestedWorkspace && draft?.workspaceSlug && draft.workspaceSlug!==requestedWorkspace) draft=null;
   const target=requestedWorkspace||draft?.workspaceSlug||(isLocalMode?getLocalModeInfo().workspaceSlug:null);
   let active=true;
   async function start(){
   if(!legacyBookingEnabled || (target&&!isLocalMode)){if(active)setGate("blocked");return;}
   if(target&&isLocalMode){
     try{const {data}=await api.get("/public/barbershops/"+encodeURIComponent(target));if(data?.bookingEnabled!==true){if(active)setGate("blocked");return;}}
     catch{if(active)setGate("blocked");return;}
     if(!active)return;
     setActiveWorkspace(target);
   }
   if(!active)return;
   blocked.current=false;setGate("allowed");
   const date=draft?.date>=today()&&draft.service?draft.date:today();
   setValue("date",date);
   if(draft?.service)setValue("service",draft.service);
   Promise.all([api.get("/catalog/services"),api.get("/catalog/professionals")]).then(([services,team])=>{setCatalog(Array.isArray(services.data)?services.data:[]);setProfessionals(Array.isArray(team.data)?team.data:[]);}).catch(()=>{setCatalog([]);setProfessionals([]);}).finally(()=>{if(active)load(date,draft?.time);});
   }
   start();return()=>{active=false;blocked.current=true;seq.current++;};
 },[]);
 async function load(date,preferred,selectedProfessional){
   if(blocked.current)return;
   const current=++seq.current;
   setSlots([]);setValue("time","");setNotice("");setState("loading");
   if(!date||date<today()){setState("error");return;}
   try{
     const person=selectedProfessional??watch("professional");
     const {data}=await api.get("/appointment/by-date/"+encodeURIComponent(date),{params:isLocalMode&&person?{professional:person}:{}});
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
   if(blocked.current)return;
   setNotice("");
   const token=localStorage.getItem("token");
   if(!token){sessionStorage.setItem("bookingDraft",JSON.stringify({...data,...(isLocalMode?{workspaceSlug:getLocalModeInfo().workspaceSlug}:{})}));router.push("/signin");return;}
   if(state!=="ready"||!slots.includes(data.time)){setNotice("Escolha um horário disponível.");return;}
   try{
     const check=await api.get("/appointment/check",{params:{date:data.date,time:data.time,...(isLocalMode&&data.professional?{professional:data.professional}:{})}});
     const availability=check.data;
     if(typeof availability.exists!=="boolean") throw new Error("invalid check");
     if(availability.exists){await load(data.date);setNotice("Esse horário acabou de ficar indisponível. Escolha outro.");return;}
     const payload = isLocalMode ? data : {date:data.date,time:data.time,service:data.service};
     await api.post("/appointment",payload);
     sessionStorage.removeItem('bookingDraft');setReceipt(data);
   }catch(error){if(error.response?.status===401){sessionStorage.setItem("bookingDraft",JSON.stringify({...data,...(isLocalMode?{workspaceSlug:getLocalModeInfo().workspaceSlug}:{})}));router.push("/signin");return;}if(error.response?.status===409){await load(data.date);setNotice("Esse horário acabou de ficar indisponível. Escolha outro.");return;}setNotice("Não foi possível concluir o agendamento. Confira sua conexão e tente novamente.");}
 }
 if(gate!=="allowed")return <ExperienceShell eyebrow="Sua reserva" title={gate==="checking"?"Verificando disponibilidade":"Agendamentos indisponíveis"} description={gate==="checking"?"Aguarde a confirmação do estabelecimento.":"As reservas online ainda não estão habilitadas neste ambiente."}><Link className="ui-secondary" href="/">Voltar ao início</Link></ExperienceShell>;
 return <Formulario services={catalog} professionals={professionals} setValue={setValue} register={register} handleSubmit={handleSubmit} errors={errors} isSubmitting={isSubmitting} verificarHorariosDisponiveis={load} horariosDisponiveis={slots} state={state} notice={notice} receipt={receipt} onSubmit={onSubmit} selection={watch()} today={today()}/>;
}
