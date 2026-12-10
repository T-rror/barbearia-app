"use client";
import { useState } from "react";
import Link from "next/link";
import api from "../../lib/api";
import ExperienceShell from "../components/ExperienceShell";
import { isLocalMode } from "../../lib/local-mode";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setNotice("");
    setError("");
    setBusy(true);
    try {
      await api.post("/auth/forgot-password", { email: email.trim() });
      setNotice("Se houver uma conta com esse e-mail, enviaremos um link para redefinir a senha. Confira sua caixa de entrada e o spam.");
    } catch {
      setError("Não foi possível solicitar a recuperação agora. Tente novamente em alguns minutos.");
    } finally {
      setBusy(false);
    }
  }

  return <ExperienceShell eyebrow="Acesso à conta" title="Recupere sua senha" description="Informe o e-mail da sua conta e enviaremos um link seguro para criar uma nova senha.">
    {isLocalMode ? <div className="space-y-4"><p className="rounded-xl border border-amber-900 bg-amber-950/30 p-3 text-sm text-amber-100">A recuperação por e-mail funciona quando o app está conectado à API. Esta simulação local guarda os dados somente neste navegador.</p><Link href="/signin" className="font-bold text-[#eab77a] underline underline-offset-4">Voltar para entrar</Link></div> : <form onSubmit={submit} className="space-y-5">
      <label htmlFor="recovery-email" className="block text-sm font-medium text-stone-200">E-mail<input id="recovery-email" name="email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)} className="ui-field mt-2 w-full" /></label>
      {notice && <p role="status" className="rounded-xl border border-emerald-900 bg-emerald-950/40 p-3 text-sm text-emerald-200">{notice}</p>}
      {error && <p role="alert" className="rounded-xl border border-red-900 bg-red-950/40 p-3 text-sm text-red-200">{error}</p>}
      <button type="submit" disabled={busy} className="ui-primary w-full">{busy ? "Enviando…" : "Enviar link de recuperação"}</button>
    </form>}
    <p className="mt-6 border-t border-stone-700 pt-5 text-center text-sm text-stone-300"><Link href="/signin" className="font-bold text-[#eab77a] underline underline-offset-4">Voltar para entrar</Link></p>
  </ExperienceShell>;
}
