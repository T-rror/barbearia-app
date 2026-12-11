// @ts-nocheck -- Google Identity Services exposes browser globals loaded at runtime.
"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import api from "../../../lib/api";
import { isLocalMode } from "../../../lib/local-mode";
import { googleAuthDestination } from "../../../lib/google-auth-destination.cjs";

export default function GoogleAuth({ professional = false } = {}) {
  const router = useRouter();
  const buttonRef = useRef(null);
  const [notice, setNotice] = useState("");
  const [pendingCredential, setPendingCredential] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (isLocalMode || !clientId) return;
    let cancelled = false;
    const initialize = () => {
      if (cancelled || !window.google?.accounts?.id || !buttonRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: ({ credential }) => void submitCredential(credential),
      });
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: "outline",
        size: "large",
        shape: "rectangular",
        text: "continue_with",
        width: Math.min(360, Math.floor(buttonRef.current.parentElement?.getBoundingClientRect().width || 360)),
      });
    };
    let script = document.getElementById("google-identity-services");
    if (!script) {
      script = document.createElement("script");
      script.id = "google-identity-services";
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = initialize;
      document.head.appendChild(script);
    } else if (window.google?.accounts?.id) initialize();
    else script.addEventListener("load", initialize, { once: true });
    return () => { cancelled = true; };
  }, []);

  async function submitCredential(credential, suppliedPhone) {
    setNotice("");
    setBusy(true);
    try {
      const result = await api.post("/auth/google", {
        credential,
        ...(suppliedPhone ? { phone: suppliedPhone } : {}),
      });
      if (result.data.requiresPhone) {
        setPendingCredential(credential);
        return;
      }
      localStorage.setItem("token", result.data.accessToken);
      const me = await api.get("/auth/me");
      const resume = new URLSearchParams(window.location.search).get("retomar") === "1";
      const target = googleAuthDestination(me.data, {
        professional,
        resume,
        returnPath: sessionStorage.getItem("tenantBookingReturn") || "",
        legacyBooking: process.env.NEXT_PUBLIC_LEGACY_BOOKING_ENABLED === "true",
      });
      if (resume && target.startsWith("/b/")) sessionStorage.removeItem("tenantBookingReturn");
      router.push(target);
    } catch {
      localStorage.removeItem("token");
      setNotice("Não foi possível entrar com Google. Confira a conta e tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  function submitPhone(event) {
    event.preventDefault();
    if (!/^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/.test(phone.trim())) {
      setNotice("Informe um telefone válido com DDD.");
      return;
    }
    void submitCredential(pendingCredential, phone.trim());
  }

  if (isLocalMode || !process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) return null;
  return <div className="space-y-3">
    <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wider text-stone-500"><span className="h-px flex-1 bg-stone-700"/>ou<span className="h-px flex-1 bg-stone-700"/></div>
    <div className="flex justify-center"><div ref={buttonRef} /></div>
    {busy && <p role="status" className="text-center text-sm text-stone-300">Conectando à sua conta Google…</p>}
    {pendingCredential && <form onSubmit={submitPhone} className="space-y-3 rounded-xl border border-stone-700 bg-stone-900/60 p-4">
      <label htmlFor="google-phone" className="block text-sm font-medium text-stone-200">Telefone com DDD</label>
      <input id="google-phone" name="phone" type="tel" autoComplete="tel-national" value={phone} onChange={event => setPhone(event.target.value)} placeholder="(21) 99999-9999" required className="ui-field w-full" />
      <p className="text-xs text-stone-400">Precisamos do telefone para concluir seu cadastro e facilitar suas reservas.</p>
      <button type="submit" disabled={busy} className="ui-primary w-full">{busy ? "Criando conta…" : "Continuar"}</button>
    </form>}
    {notice && <p role="alert" className="rounded-xl border border-red-900 bg-red-950/40 p-3 text-sm text-red-200">{notice}</p>}
  </div>;
}
