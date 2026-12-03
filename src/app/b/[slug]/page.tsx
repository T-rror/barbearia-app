// @ts-nocheck -- migrated to TypeScript; detailed typing is staged per module.
"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Scissors, CalendarDays, ArrowLeft, Clock3, ShieldCheck, ArrowRight, MapPin } from "lucide-react";
import api from "../../../lib/api";
import brandTools from "../../../lib/brand-demo.cjs";
import { isLocalMode, setActiveWorkspace } from "../../../lib/local-mode";

const money = cents => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export default function PublicBarbershop() {
  const { slug } = useParams();
  const router = useRouter();
  const [item, setItem] = useState(null);
  const [state, setState] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  const [hostTenant, setHostTenant] = useState(false);
  useEffect(() => { const host=window.location.hostname; const root=process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost"; setHostTenant(host === String(slug)+"."+root); },[slug]);
  useEffect(() => {
    let active = true;
    setState("loading"); setItem(null);
    api.get("/public/barbershops/" + encodeURIComponent(slug))
      .then(({ data }) => { if (active) { setItem(data); setState("ready"); } })
      .catch(error => { if (active) setState(error.response?.status === 404 ? "notfound" : "error"); });
    return () => { active = false; };
  }, [slug, attempt]);
  const brand = item?.brand || {};
  const accent = /^#[0-9a-fA-F]{6}$/.test(brand.accent || "") ? brand.accent : "#234e39";
  const photo = ["/imagens/corte1.jpg","/imagens/corte2.jpg","/imagens/corte3.jpg"].includes(brand.photo) ? brand.photo : "";
  const layout = ["compact","editorial","rounded"].includes(brand.layout) ? brand.layout : "editorial";
  const font = brand.font === "sans-serif" ? "Arial, Helvetica, sans-serif" : "Georgia, serif";
  const services = item?.services || [];
  const professionals = item?.professionals || [];
  function book(service = "") {
    setActiveWorkspace(slug);
    if (service && typeof window !== "undefined") sessionStorage.setItem("bookingDraft", JSON.stringify({ service, workspaceSlug: slug }));
    router.push("/agendamento?workspace=" + encodeURIComponent(slug));
  }
  return <main className="tenant-public" data-layout={layout} style={{ "--tenant-accent": accent, "--tenant-on": brandTools.foreground(accent), "--tenant-title-font": font }}>
    <header className="tenant-public-nav"><span><Scissors size={22}/><b>{item?.name || "Barbearia"}</b></span><Link href="/"><ArrowLeft size={16}/> Início</Link></header>
    {isLocalMode&&<p className="tenant-local-note" role="status"><ShieldCheck size={15}/> Simulação local · perfil, horários e reservas são dados de teste neste navegador.</p>}
    <section className="tenant-public-hero">
      <div className="tenant-public-art" style={photo ? { backgroundImage: `linear-gradient(0deg,#15291f99,#15291f44),url(${photo})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined} aria-hidden="true"><Scissors size={90} strokeWidth={.6}/></div>
      <div><span className="platform-eyebrow">ESPAÇO PROFISSIONAL</span><h1>{item?.name || "Barbearia"}</h1><p>{brand.tag || "Seu momento de cuidado começa aqui."}</p>{brand.city&&<p className="tenant-public-location"><MapPin size={15}/>{brand.city}</p>}
        {state === "ready" && item?.bookingEnabled && !hostTenant && <button className="tenant-public-back mt-5 px-5" onClick={() => book()}>Agendar horário <ArrowRight size={17}/></button>}
      </div>
    </section>
    <section className="tenant-public-content">
      {state === "loading" && <p role="status">Carregando perfil…</p>}
      {state === "notfound" && <div className="tenant-public-card"><div><h2>Este perfil não está disponível</h2><p>Confira o endereço ou volte para a página inicial.</p></div></div>}
      {state === "error" && <div role="alert" className="tenant-public-card"><div><h2>Não foi possível carregar o perfil</h2><p>Tente novamente mais tarde.</p><button className="ui-secondary mt-3" onClick={() => setAttempt(n=>n+1)}>Tentar novamente</button></div></div>}
      {state === "ready" && <>
        {!item.bookingEnabled&&<p className="tenant-public-card" role="status">Agendamentos ainda não habilitados neste estabelecimento.</p>}
        <div className="tenant-public-section-head"><div><span className="platform-eyebrow">CARDÁPIO</span><h2>Escolha seu serviço</h2></div><CalendarDays size={22}/></div>
        {services.length ? <div className="tenant-service-grid">{services.map(service => <article className="tenant-service" key={service.id}>
          <div><h3>{service.name}</h3><p><Clock3 size={14}/>{service.durationMinutes} min</p></div><strong>{money(service.priceCents)}</strong>
          {item.bookingEnabled && !hostTenant ? <button onClick={() => book(service.name)}>Escolher horário <ArrowRight size={15}/></button> : <span className="tenant-service-disabled">Agendamento indisponível</span>}
        </article>)}</div> : <div className="tenant-public-card"><Scissors size={24}/><div><h2>Serviços em preparação</h2><p>Esta barbearia ainda não publicou o catálogo.</p></div></div>}
        <div className="tenant-public-section-head"><div><span className="platform-eyebrow">QUEM ATENDE</span><h2>Profissionais</h2></div><Scissors size={22}/></div>
        {professionals.length ? <div className="tenant-team">{professionals.map(person => <article key={person.id}><span><Scissors size={19}/></span><strong>{person.name}</strong><small>Profissional da equipe</small></article>)}</div> : <p className="tenant-public-card">A equipe será apresentada em breve.</p>}
      </>}
      <Link className="tenant-public-back mt-4 px-5" href="/">Voltar ao início</Link>
      <p className="tenant-public-footer"><ShieldCheck size={15}/>{isLocalMode ? "Simulação local · perfil e reservas neste navegador" : "Perfil do estabelecimento"}</p>
    </section>
  </main>;
}
