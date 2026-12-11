"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import api from "../../../lib/api";
import ExperienceShell from "../../components/ExperienceShell";
export default function Security(){
 const router=useRouter(),[current,setCurrent]=useState(""),[password,setPassword]=useState(""),[confirm,setConfirm]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState(""),[done,setDone]=useState(false);
 useEffect(()=>{if(!localStorage.getItem("token"))router.replace("/signin");},[]);
 async function submit(e){e.preventDefault();if(busy)return;setError("");if(password!==confirm||password.length<8||new TextEncoder().encode(password).length>72){setError("Confira as duas senhas. Use no mínimo 8 caracteres e até 72 bytes.");return;}setBusy(true);try{await api.post("/auth/change-password",{currentPassword:current,newPassword:password});localStorage.removeItem("token");setCurrent("");setPassword("");setConfirm("");setDone(true);}catch(e){setError(e.response?.status===401?"Senha atual incorreta ou sessão expirada.":"Não foi possível alterar a senha. Tente novamente.");}finally{setBusy(false);}}
 return <ExperienceShell eyebrow="Minha conta" title="Alterar senha" description="Após alterar a senha, suas sessões serão encerradas por segurança.">{done?<><p role="status">Senha alterada com sucesso.</p><Link href="/signin" className="ui-primary">Entrar novamente</Link></>:<form className="space-y-4" onSubmit={submit}>{[["Senha atual",current,setCurrent,"current-password"],["Nova senha",password,setPassword,"new-password"],["Confirmar nova senha",confirm,setConfirm,"new-password"]].map(([label,value,change,auto])=><label className="block" key={String(label)}>{String(label)}<input className="ui-field mt-2" type="password" required autoComplete={String(auto)} value={String(value)} onChange={e=>(change as (v:string)=>void)(e.target.value)}/></label>)}{error&&<p role="alert">{error}</p>}<button className="ui-primary w-full" disabled={busy}>{busy?"Salvando…":"Alterar senha"}</button><Link className="ui-secondary" href="/recuperar-senha">Esqueci minha senha</Link></form>}</ExperienceShell>;
}