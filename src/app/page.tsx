"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, CalendarDays, Check, CircleUserRound,
  Clock3, LayoutDashboard, Palette, Scissors, Settings2, ShieldCheck,
  Sparkles, Store, Users,
} from "lucide-react";
import { isLocalMode } from "../lib/local-mode";
import { legacyBookingEnabled } from "../lib/booking-policy";

const tabs = [
  { id: "inicio", label: "Início", icon: LayoutDashboard },
  { id: "cliente", label: "Sou cliente", icon: CircleUserRound },
  { id: "profissional", label: "Sou profissional", icon: Scissors },
];

const journeys = {
  cliente: {
    title: "Seu próximo atendimento começa aqui.",
    description: legacyBookingEnabled ? "Escolha um serviço, encontre um horário e acompanhe suas reservas em um só lugar." : "Encontre uma barbearia, veja os serviços publicados e acesse sua conta.",
    actions: [
      { icon: Store, title: legacyBookingEnabled ? "Conhecer a barbearia" : "Pesquisar barbearias", text: "Veja os serviços, profissionais e informações do espaço.", href: isLocalMode ? "/b/barbearia-da-neguinha" : "/catalogo", label: isLocalMode ? "Abrir perfil" : legacyBookingEnabled ? "Ver catálogo" : "Pesquisar barbearias" },
      { icon: CalendarDays, title: "Fazer uma reserva", text: "Escolha o serviço e o horário que funcionam para você.", href: "/agendamento", label: "Agendar horário", primary: true },
      { icon: Clock3, title: legacyBookingEnabled ? "Minhas reservas" : "Minha conta", text: legacyBookingEnabled ? "Consulte seu histórico, remarque ou cancele um atendimento." : "Consulte os dados da sua conta.", href: "/meus-agendamentos", label: "Ver minha conta" },
    ],
  },
  profissional: {
    title: "Organize sua barbearia do seu jeito.",
    description: "Configure seu espaço, publique seu perfil e cuide da agenda e dos clientes.",
    actions: [
      { icon: Sparkles, title: "Começar configuração", text: "Crie sua conta profissional e prepare o espaço para publicar.", href: "/comece", label: "Configurar espaço", primary: true },
      { icon: LayoutDashboard, title: "Abrir painel", text: "Entre no portal para acessar e publicar seu espaço.", href: "/comece?modo=entrar", label: "Entrar no painel" },
      { icon: Settings2, title: "Catálogo e equipe", text: isLocalMode ? "Gerencie serviços e profissionais simulados." : "Cadastre serviços e profissionais no seu espaço.", href: isLocalMode ? "/admin/catalogo" : "/comece?modo=entrar", label: isLocalMode ? "Gerenciar catálogo" : "Acessar meu espaço" },
    ],
  },
};

function ActionCard({ item }) {
  const Icon = item.icon;
  return <article className="hub-action-card">
    <span className="hub-action-icon"><Icon size={20} aria-hidden="true" /></span>
    <div><h3>{item.title}</h3><p>{item.text}</p></div>
    <Link className={item.primary ? "hub-action-link is-primary" : "hub-action-link"} href={item.href}>
      {item.label}<ArrowUpRight size={16} aria-hidden="true" />
    </Link>
  </article>;
}

export default function Home() {
  const [activeTab, setActiveTab] = useState("inicio");
  const current = journeys[activeTab];
  function moveTab(event) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const index = tabs.findIndex(tab => tab.id === activeTab);
    const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : (index + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
    setActiveTab(tabs[next].id);
    document.getElementById(`hub-tab-${tabs[next].id}`)?.focus();
  }

  return <main className="hub-shell">
    <header className="hub-header">
      <Link className="hub-brand" href="/" aria-label="Studio, início"><span><Scissors size={19} /></span><b>Studio<span>.</span></b></Link>
      <div className="hub-header-right">
        {isLocalMode && <span className="hub-local-status"><i /> Simulação local</span>}
        <Link href="/signin" className="hub-signin">Entrar <ArrowUpRight size={15} /></Link>
      </div>
    </header>

    <section className="hub-welcome" aria-labelledby="hub-title">
      <div className="hub-welcome-copy">
        <span className="hub-kicker"><ShieldCheck size={15} /> GESTÃO E AGENDAMENTO</span>
        <h1 id="hub-title">A barbearia em <em>movimento.</em></h1>
        <p>Um espaço para cuidar da agenda, dos clientes e de cada detalhe da sua experiência.</p>
      </div>
      <div className="hub-welcome-mark" aria-hidden="true"><Scissors size={43} strokeWidth={1.2} /></div>
    </section>

    <nav className="hub-tabs" role="tablist" aria-label="Escolha sua jornada">
      {tabs.map(({ id, label, icon: Icon }) => <button key={id} type="button" role="tab" id={`hub-tab-${id}`} aria-selected={activeTab === id} aria-controls="hub-tabpanel" tabIndex={activeTab === id ? 0 : -1} onKeyDown={moveTab} onClick={() => setActiveTab(id)}>
        <Icon size={17} aria-hidden="true" />{label}
      </button>)}
    </nav>

    <section className="hub-panel" role="tabpanel" id="hub-tabpanel" aria-labelledby={`hub-tab-${activeTab}`}>
      {activeTab === "inicio" ? <>
        <div className="hub-panel-heading"><div><span className="hub-kicker">PONTO DE PARTIDA</span><h2>O que você quer fazer?</h2><p>Escolha uma jornada para continuar.</p></div></div>
        <div className="hub-path-grid">
          <button type="button" className="hub-path-card hub-path-customer" onClick={() => setActiveTab("cliente")}>
            <span className="hub-path-icon"><CalendarDays size={22} /></span><span className="hub-path-tag">PARA CLIENTES</span><h3>{legacyBookingEnabled ? "Agendar um atendimento" : "Conhecer serviços"}</h3><p>{legacyBookingEnabled ? "Escolha um serviço, veja os horários e acompanhe suas reservas." : "Consulte o catálogo e acesse sua conta. Reservas online ainda indisponíveis."}</p><span className="hub-path-continue">{legacyBookingEnabled ? "Encontrar meu horário" : "Ver opções"} <ArrowRight size={17} /></span>
          </button>
          <button type="button" className="hub-path-card hub-path-pro" onClick={() => setActiveTab("profissional")}>
            <span className="hub-path-icon"><Scissors size={22} /></span><span className="hub-path-tag">PARA PROFISSIONAIS</span><h3>Gerenciar a barbearia</h3><p>Configure o espaço, publique o perfil e organize sua operação.</p><span className="hub-path-continue">Ir para gestão <ArrowRight size={17} /></span>
          </button>
        </div>
        <div className="hub-overview-strip"><div><span><Check size={16}/></span><p><b>Perfil público</b><small>Apresente serviços e profissionais</small></p></div><div><span><Palette size={16}/></span><p><b>Identidade própria</b><small>Personalize cores e apresentação</small></p></div><div><span><Users size={16}/></span><p><b>Agenda conectada</b><small>Reservas e clientes no painel</small></p></div></div>
      </> : <>
        <div className="hub-panel-heading"><div><span className="hub-kicker">{activeTab === "cliente" ? "JORNADA DO CLIENTE" : "JORNADA PROFISSIONAL"}</span><h2>{current.title}</h2><p>{current.description}</p></div></div>
        <div className="hub-action-grid">{current.actions.filter(item => legacyBookingEnabled || item.href !== "/agendamento").map(item => <ActionCard key={item.title} item={item} />)}</div>
      </>}
    </section>

    {isLocalMode && <section className="hub-panel" aria-label="Barbearias demonstrativas"><div className="hub-panel-heading"><div><span className="hub-kicker">MULTI-TENANT · SIMULAÇÃO</span><h2>Explore três barbearias</h2><p>Perfis de demonstração independentes. Reservas reais desativadas.</p></div></div><div className="hub-action-grid">{[["luiz","Luiz Barber"],["matheus","Matheus Barbearia"],["imperial","Imperial Barbearia"]].map(([slug,name])=><article className="hub-action-card" key={slug}><div><h3>{name}</h3><p>Perfil público de teste</p></div><Link className="hub-action-link" href={"/b/"+slug}>Ver {name}<ArrowUpRight size={16} aria-hidden="true"/></Link></article>)}</div></section>}
    <footer className="hub-footer"><span>Studio · Gestão para barbearias</span><span>{isLocalMode ? "Jornadas simuladas · dados salvos neste navegador." : "Acesse sua conta para continuar."}</span></footer>
  </main>;
}
