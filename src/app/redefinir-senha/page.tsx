"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "../../lib/api";
import ExperienceShell from "../components/ExperienceShell";
import { isLocalMode } from "../../lib/local-mode";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const fragment = new URLSearchParams(window.location.hash.slice(1));
    setToken(fragment.get("token") || "");
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (password !== confirmation) {
      setError("As senhas não coincidem.");
      return;
    }
    setBusy(true);
    try {
      await api.post("/auth/reset-password", { token, newPassword: password });
      setNotice("Senha redefinida. Você já pode entrar com a nova senha.");
      setTimeout(() => router.replace("/signin"), 1400);
    } catch {
      setError("Este link é inválido ou expirou. Solicite uma nova recuperação de senha.");
    } finally {
      setBusy(false);
    }
  }

  return <ExperienceShell eyebrow="Segurança da conta" title="Crie uma nova senha" description="O link é de uso único e expira após 20 minutos.">
    {isLocalMode ? <div className="space-y-4"><p className="rounded-xl border border-amber-900 bg-amber-950/30 p-3 text-sm text-amber-100">A redefinição de senha requer conexão com a API e validação do link enviado por e-mail. A simulação local não acessa esses serviços.</p><Link href="/signin" className="font-bold text-[#eab77a] underline underline-offset-4">Voltar para entrar</Link></div> : !token ? <div className="space-y-4"><p role="alert" className="rounded-xl border border-red-900 bg-red-950/40 p-3 text-sm text-red-200">Link de recuperação inválido ou incompleto.</p><Link href="/esqueci-senha" className="font-bold text-[#eab77a] underline underline-offset-4">Solicitar outro link</Link></div> : <form onSubmit={submit} className="space-y-4">
      <label htmlFor="new-password" className="block text-sm font-medium text-stone-200">Nova senha<input id="new-password" name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={password} onChange={event => setPassword(event.target.value)} className="ui-field mt-2 w-full" /></label>
      <label htmlFor="confirm-password" className="block text-sm font-medium text-stone-200">Confirme a nova senha<input id="confirm-password" name="confirmation" type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={confirmation} onChange={event => setConfirmation(event.target.value)} className="ui-field mt-2 w-full" /></label>
      {notice && <p role="status" className="rounded-xl border border-emerald-900 bg-emerald-950/40 p-3 text-sm text-emerald-200">{notice}</p>}
      {error && <p role="alert" className="rounded-xl border border-red-900 bg-red-950/40 p-3 text-sm text-red-200">{error}</p>}
      <button type="submit" disabled={busy} className="ui-primary w-full">{busy ? "Salvando…" : "Redefinir senha"}</button>
    </form>}
  </ExperienceShell>;
}
