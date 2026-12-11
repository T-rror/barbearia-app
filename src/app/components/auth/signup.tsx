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

const schema=yup.object({
 name:yup.string().trim().required("Informe seu nome").max(120),
 phone:yup.string().required("Informe seu telefone").matches(/^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/,"Informe o telefone com DDD"),
 email:yup.string().trim().email("E-mail inválido").required("Informe seu e-mail"),
 password:yup.string().min(8,"Mínimo de 8 caracteres").required("Informe sua senha").test("bcrypt-bytes","Senha deve ter até 72 bytes",v=>!v||new TextEncoder().encode(v).length<=72),
 confirmPassword:yup.string().oneOf([yup.ref("password")],"Senhas não coincidem").required("Confirme a senha")
});
export default function SignupForm(){
 const router=useRouter();
 const [notice,setNotice]=useState(""),[resume,setResume]=useState(false);
 useEffect(()=>setResume(!!bookingReturn()),[]);
 const {register,handleSubmit,formState:{errors,isSubmitting}}=useForm({resolver:yupResolver(schema)});
 async function onSubmit({confirmPassword,...data}){
   setNotice("");
   try{
     await api.post("/auth/signup",data);
     const res=await api.post("/auth/signin",{email:data.email,password:data.password});
     localStorage.setItem("token",res.data.accessToken);
     const me=await api.get("/auth/me");
     const target=bookingReturn();
     if(target){sessionStorage.removeItem("tenantBookingReturn");router.push(target);}
     else if(ownsWorkspace(me.data)) router.push("/painel/configuracao");
     else if(me.data.role==="CLIENTE") router.push(legacyBookingEnabled?"/agendamento":"/meus-agendamentos");
     else if(["ADMIN","BARBEIRO"].includes(me.data.role)) router.push("/admin");
     else throw new Error("Perfil inválido");
   }catch(e){localStorage.removeItem("token");setNotice(e.response?.status===409?"Já existe uma conta com esse e-mail. Faça login para continuar.":"Não foi possível finalizar o cadastro. Tente entrar se sua conta já foi criada.");}
 }
 return <ExperienceShell eyebrow="Primeiro acesso" title="Crie sua conta" description="Cadastre-se para escolher seu serviço e reservar um horário.">
   <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
     <FormField name="name" label="Nome" autoComplete="name" register={register} error={errors.name}/>
     <FormField name="phone" label="Telefone" type="tel" autoComplete="tel-national" hint="Inclua o DDD." register={register} error={errors.phone}/>
     <FormField name="email" label="E-mail" type="email" autoComplete="email" register={register} error={errors.email}/>
     <FormField name="password" label="Senha" type="password" autoComplete="new-password" hint="Use pelo menos 8 caracteres." register={register} error={errors.password}/>
     <FormField name="confirmPassword" label="Confirmar senha" type="password" autoComplete="new-password" register={register} error={errors.confirmPassword}/>
     {notice&&<p role="alert" className="rounded-xl border border-red-900 bg-red-950/40 p-3 text-sm text-red-200">{notice}</p>}
     <button type="submit" disabled={isSubmitting} className="ui-primary w-full">{isSubmitting?"Criando conta…":"Criar Conta"}</button>
   </form>
   <GoogleAuth />
   <p className="mt-6 border-t border-stone-700 pt-5 text-center text-sm text-stone-300">Já tem conta? <Link href={resume?"/signin?retomar=1":"/signin"} className="font-bold text-[#eab77a] underline underline-offset-4">Faça login</Link></p>
 </ExperienceShell>;
}
