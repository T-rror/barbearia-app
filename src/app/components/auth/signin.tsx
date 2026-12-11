// @ts-nocheck -- migrated to TypeScript; detailed typing is staged per module.
"use client";
import { useEffect,useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "../../../lib/api";
import {ownsWorkspace,bookingReturn} from "../../../lib/account-context";
import { legacyBookingEnabled } from "../../../lib/booking-policy";
import ExperienceShell from "../ExperienceShell";
import FormField from "../FormField";
import GoogleAuth from "./google-auth";

const schema=yup.object({email:yup.string().trim().email("E-mail inválido").required("Informe seu e-mail"),password:yup.string().required("Informe sua senha")});
export default function LoginForm(){
 const router=useRouter();
 const [notice,setNotice]=useState(""),[resume,setResume]=useState(false);
 useEffect(()=>setResume(!!bookingReturn()),[]);
 const {register,handleSubmit,formState:{errors,isSubmitting}}=useForm({resolver:yupResolver(schema)});
 async function onSubmit(data){
   setNotice("");
   try{
     const res=await api.post("/auth/signin",data);
     localStorage.setItem("token",res.data.accessToken);
     const me=await api.get("/auth/me");
     const target=bookingReturn();
     if(target){sessionStorage.removeItem("tenantBookingReturn");router.push(target);}
     else if(ownsWorkspace(me.data)) router.push("/painel/configuracao");
     else if(me.data.role==="CLIENTE") router.push(legacyBookingEnabled?"/agendamento":"/meus-agendamentos");
     else if(["ADMIN","BARBEIRO"].includes(me.data.role)) router.push("/admin");
     else throw new Error("Perfil inválido");
   }catch(e){localStorage.removeItem("token");setNotice(e.response?.status===401?"E-mail ou senha incorretos. Confira os dados e tente novamente.":"Não foi possível entrar. Tente novamente.");}
 }
 return <ExperienceShell eyebrow="Sua conta" title="Bem-vindo de volta." description="Entre para reservar um horário ou administrar sua agenda.">
   <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
     <FormField name="email" label="E-mail" type="email" autoComplete="email" register={register} error={errors.email}/>
     <FormField name="password" label="Senha" type="password" autoComplete="current-password" register={register} error={errors.password}/>
     {notice&&<p role="alert" className="rounded-xl border border-red-900 bg-red-950/40 p-3 text-sm text-red-200">{notice}</p>}
     <button type="submit" disabled={isSubmitting} className="ui-primary w-full">{isSubmitting?"Entrando…":"Entrar"}</button>
   </form>
   <GoogleAuth />
   <Link href="/recuperar-senha" className="ui-secondary mt-4">Esqueci minha senha</Link>
   <p className="mt-6 border-t border-stone-700 pt-5 text-center text-sm text-stone-300">Primeira vez aqui? <Link href={resume?"/signup?retomar=1":"/signup"} className="font-bold text-[#eab77a] underline underline-offset-4">Cadastre-se</Link></p>
 </ExperienceShell>;
}
