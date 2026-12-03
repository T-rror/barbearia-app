"use client";
import {useState} from "react";
import Link from "next/link";
import api from "../../lib/api";
import ExperienceShell from "../components/ExperienceShell";
export default function ForgotPassword(){
 const [email,setEmail]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState("");
 async function submit(e){e.preventDefault();if(busy)return;setBusy(true);setError("");setMessage("");try{await api.post("/auth/forgot-password",{email:email.trim()});setMessage("Se houver uma conta com esse e-mail, você receberá instruções. Confira também a caixa de spam.");}catch(e){setError(e.response?.status===503?"O envio por e-mail está temporariamente indisponível. Tente novamente mais tarde.":"Não foi possível solicitar a recuperação. Tente novamente.");}finally{setBusy(false);}}
 return <ExperienceShell eyebrow="Segurança" title="Recupere sua senha" description="Informe o e-mail cadastrado para receber um link de recuperação."><form className="space-y-4" onSubmit={submit}><label className="block">E-mail<input type="email" autoComplete="email" required className="ui-field mt-2" value={email} onChange={e=>setEmail(e.target.value)}/></label>{message&&<p role="status">{message}</p>}{error&&<p role="alert">{error}</p>}<button className="ui-primary w-full" disabled={busy}>{busy?"Enviando…":"Enviar link de recuperação"}</button></form><Link className="ui-secondary mt-4" href="/signin">Voltar ao login</Link></ExperienceShell>;
}