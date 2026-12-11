"use client";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import ExperienceShell from "../components/ExperienceShell";
import GoogleAuth from "../components/auth/google-auth";
import api from "../../lib/api";
import { isLocalMode, localRegister } from "../../lib/local-mode";

export default function Start(){
 const router=useRouter();
 const [mode,setMode]=useState("signup"),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const [data,setData]=useState({name:"",phone:"",email:"",password:"",confirm:""});
 useEffect(()=>{if(new URLSearchParams(window.location.search).get("modo")==="entrar")setMode("signin");},[]);
 const field=(key,label,type="text",autoComplete)=> <label className="block text-sm font-medium" key={key}>{label}<input className="ui-field mt-2" type={type} autoComplete={autoComplete} required value={data[key]} onChange={e=>setData({...data,[key]:e.target.value})}/></label>;
 async function submit(e){
  e.preventDefault();if(busy)return;setError("");
  if(mode==="signup"&&(data.password!==data.confirm||data.password.length<8||new TextEncoder().encode(data.password).length>72)){setError("Use uma senha de 8 caracteres ou mais, até 72 bytes, e confirme a senha.");return;}
  setBusy(true);let accountCreated=false;
  try{
   if(mode==="signup"){
    const account={name:data.name.trim(),phone:data.phone,email:data.email.trim(),password:data.password};
    if(isLocalMode)await localRegister(account,"BARBEIRO");else await api.post("/auth/signup",account);
    accountCreated=true;
   }
   const res=await api.post("/auth/signin",{email:data.email.trim(),password:data.password});
   localStorage.setItem("token",res.data.accessToken);
   // The professional portal uses workspace membership, never elevation of the global role.
   await api.get("/auth/me");router.push("/painel/configuracao");
  }catch(e){localStorage.removeItem("token");setError(accountCreated?"Sua conta foi criada, mas não foi possível entrar. Use Já tenho conta para continuar.":e.response?.status===409?"Já existe uma conta com esse e-mail. Entre com sua conta.":e.response?.status===400?"Confira o nome, telefone com DDD, e-mail e senha.":e.response?.status===401?"E-mail ou senha incorretos.":!e.response?"Não foi possível conectar ao servidor. Tente novamente.":"O servidor não conseguiu concluir o cadastro. Tente novamente.");if(accountCreated)setMode("signin");}
  finally{setBusy(false);}
 }
 return <ExperienceShell variant="professional" eyebrow="Portal do barbeiro" title="Seu negócio. Sua agenda." description="Crie sua conta e personalize o endereço da sua barbearia.">
  <div className="mb-5 flex flex-wrap gap-2"><button type="button" aria-pressed={mode==="signup"} className={mode==="signup"?"ui-primary":"ui-secondary"} onClick={()=>{setMode("signup");setError("");}}>Criar conta</button><button type="button" aria-pressed={mode==="signin"} className={mode==="signin"?"ui-primary":"ui-secondary"} onClick={()=>{setMode("signin");setError("");}}>Já tenho conta</button></div>
  <div className="setup-steps"><span data-current="true">01 Conta</span><span>02 Espaço</span><span>03 Publicação</span></div>
  <form className="space-y-4" onSubmit={submit}>
   {mode==="signup"&&<>{field("name","Nome","text","name")}{field("phone","Telefone","tel","tel-national")}</>}
   {field("email","E-mail","email","email")}{field("password","Senha","password",mode==="signup"?"new-password":"current-password")}
   {mode==="signup"&&field("confirm","Confirmar senha","password","new-password")}
   {error&&<p role="alert" className="text-sm text-red-300">{error}</p>}
   <button className="ui-primary w-full" disabled={busy}>{busy?"Carregando…":mode==="signup"?"Criar conta profissional":"Entrar no portal"}</button>
  </form><GoogleAuth professional />{mode==="signin"&&<Link href="/recuperar-senha" className="ui-secondary mt-4">Esqueci minha senha</Link>}<p className="mt-5 text-sm text-stone-300">{isLocalMode?"Modo local ativo: conta e configurações ficam salvas neste navegador.":"Sua conta e seu espaço serão salvos no serviço conectado."}</p>
 </ExperienceShell>;
}
