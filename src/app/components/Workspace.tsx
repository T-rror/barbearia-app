// @ts-nocheck -- migrated to TypeScript; detailed typing is staged per module.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {Scissors,CalendarDays,Users,Sparkles,Wallet,Settings2,LayoutDashboard} from "lucide-react";
import GrowthAssistant from "../demo/GrowthAssistant";
import WorkspaceBrandEditor from "./WorkspaceBrandEditor";
import DemoOnboarding from "./DemoOnboarding";
import {ClientDesk,ClubDesk} from "../demo/CommercialDesk";
import api from "../../lib/api";
import {isLocalMode} from "../../lib/local-mode";
import {
  fetchAgendamentos,
  concluirAgendamento,
  cancelarAgendamento,
  createAgendamentoAdmin,
} from "../../lib/appointment";

import { FiLogOut, FiPlus, FiClock, FiCheck, FiX, FiPhone, FiMessageSquare } from "react-icons/fi";

// Decode simples do JWT
const decodeJWT = (token) => {
  try {
    const base64Payload = token.split(".")[1];
    return JSON.parse(atob(base64Payload));
  } catch {
    return null;
  }
};

const demoRows=[{id:"demo-1",name:"Cliente exemplo A",service:"Corte clássico",date:"2030-01-01",time:"09:00"},{id:"demo-2",name:"Cliente exemplo B",service:"Corte + barba",date:"2030-01-01",time:"10:30"},{id:"demo-3",name:"Cliente exemplo C",service:"Degradê",date:"2030-01-01",time:"14:00"}];
export default function Workspace({demoMode=false}) {
  const [user, setUser] = useState(null);
  const [userInfo, setUserInfo] = useState({ name: "", avatar: "" });

  const [abaAtiva, setAbaAtiva] = useState("pendentes");
  const [editorSeed,setEditorSeed]=useState(null);
  const [currentWorkspace,setCurrentWorkspace]=useState(null);
  const [localClients,setLocalClients]=useState(null);

  const [agendamentos, setAgendamentos] = useState([]);
  const [agendamentosConcluidos, setAgendamentosConcluidos] = useState([]);
  const [agendamentosCancelados, setAgendamentosCancelados] = useState([]);

  const [loading, setLoading] = useState(true);
  const [notice,setNotice]=useState("");
  const [loadError,setLoadError]=useState(false);
  const [busy,setBusy]=useState(false);
  const [search,setSearch]=useState("");
  const [day,setDay]=useState("");
  const [confirmAction,setConfirmAction]=useState(null);
  const filterList=(items)=>items.filter(a=>(!day||String(a.date).slice(0,10)===day)&&(!search||[a.name,a.service,a.phone].some(v=>String(v||"").toLocaleLowerCase("pt-BR").includes(search.toLocaleLowerCase("pt-BR")))));
  const allAppointments=[...agendamentos,...agendamentosConcluidos,...agendamentosCancelados];
  const completedRevenue=agendamentosConcluidos.reduce((sum,item)=>sum+(Number(item.priceCents)||0),0);
  const bookedValue=agendamentos.reduce((sum,item)=>sum+(Number(item.priceCents)||0),0);

  const [novoAgendamento, setNovoAgendamento] = useState({
    nome: "",
    telefone: "",
    servico: "",
    data: "",
    hora: "",
  });

  // Atualiza do backend
  const atualizarListas = async (token) => {
    setLoadError(false);
    try {
      const data = await fetchAgendamentos(token);
      setAgendamentos(data.pendentes || []);
      setAgendamentosConcluidos(data.concluidos || []);
      setAgendamentosCancelados(data.cancelados || []);
    } catch (err) {
      setLoadError(true);
    }
  };

  // Inicialização
  useEffect(() => {
    if(demoMode){setUserInfo({name:"Profissional demo",avatar:""});setAgendamentos(demoRows.map(a=>({...a})));setLoading(false);return;}
    const token = localStorage.getItem("token");
    if (!token) return (window.location.href = "/signin");

    const payload = decodeJWT(token);
    if (!payload || !["ADMIN", "BARBEIRO"].includes(payload.role) || !Number.isFinite(payload.exp) || payload.exp * 1000 <= Date.now()) return (window.location.href = "/signin");

    setUserInfo({
      name: payload?.name || "Admin",
      avatar: payload?.avatar || "",
    });

    setUser({ token });

    if(isLocalMode){
      api.get("/local/clients").then(({data})=>setLocalClients(Array.isArray(data)?data:[])).catch(()=>setLocalClients([]));
      api.get("/workspaces/mine").then(({data})=>{if(data?.[0])setCurrentWorkspace(data[0]);else window.location.href="/painel/configuracao";}).catch(()=>setCurrentWorkspace(null));
    }

    setLoading(true);
    atualizarListas(token).finally(() => setLoading(false));
  }, []);

  // Criar agendamento
  const handleNovoAgendamento = async (e) => {
    e.preventDefault();
    if(busy) return;
    setBusy(true); setNotice('');

    try {
      if(demoMode){setAgendamentos(prev=>[...prev,{id:crypto.randomUUID(),name:novoAgendamento.nome,phone:"",service:novoAgendamento.servico,date:novoAgendamento.data,time:novoAgendamento.hora}]);setNotice("Agendamento simulado criado.");setNovoAgendamento({nome:"",telefone:"",servico:"",data:"",hora:""});setAbaAtiva("pendentes");return;}
      await createAgendamentoAdmin(
        {
          name: novoAgendamento.nome,
          phone: novoAgendamento.telefone,
          service: novoAgendamento.servico,
          date: novoAgendamento.data,
          time: novoAgendamento.hora,
          createdByAdmin: true,
        },
        user.token
      );

      setNotice(isLocalMode ? "Agendamento simulado criado neste navegador." : "Agendamento criado com sucesso!");

      setNovoAgendamento({
        nome: "",
        telefone: "",
        servico: "",
        data: "",
        hora: "",
      });

      setAbaAtiva("pendentes");
      atualizarListas(user.token);
    } catch {
      setNotice("Erro ao criar agendamento. Tente novamente.");
    } finally { setBusy(false); }
  };

  // Concluir
  const handleConcluir = async (id) => {
    try {
      if(demoMode){const item=agendamentos.find(a=>a.id===id);if(item){setAgendamentos(p=>p.filter(a=>a.id!==id));setAgendamentosConcluidos(p=>[...p,item]);setNotice("Atendimento simulado concluído.");}return;}
      await concluirAgendamento(id, user.token);
      atualizarListas(user.token);
    } catch {
      setNotice("Não foi possível concluir o atendimento.");
    }
  };

  // Cancelar
  const handleCancelar = async (id) => {
    try {
      if(demoMode){const item=agendamentos.find(a=>a.id===id);if(item){setAgendamentos(p=>p.filter(a=>a.id!==id));setAgendamentosCancelados(p=>[...p,item]);setNotice("Atendimento simulado cancelado.");}return;}
      await cancelarAgendamento(id, user.token);
      atualizarListas(user.token);
    } catch {
      setNotice("Não foi possível cancelar o atendimento.");
    }
  };

  // Logout
  const handleLogout = () => {
    if(demoMode){window.location.href="/";return;}
    localStorage.removeItem("token");
    window.location.href = "/signin";
  };

  if (loading) {
    return (
      <main className="flex items-center justify-center h-screen bg-black text-gray-300">
        Carregando...
      </main>
    );
  }

  return (
    <main className="workspace-next">
      <aside className="workspace-sidebar">
        <Link href="/" className="workspace-brand"><span><Scissors size={22}/></span><div><b>Studio.</b><small>{demoMode?"Ambiente demonstrativo":"Área profissional"}</small></div></Link>
        <nav aria-label="Menu de gestão"><p>OPERAÇÃO</p>
          {[[ "pendentes","Pendentes","Agenda",CalendarDays],["novo","Novo agendamento","Novo agendamento",FiPlus],["concluidos","Concluídos","Concluídos",FiCheck],["cancelados","Cancelados","Cancelados",FiX]].map(([id,label,display,Icon])=><button key={id} aria-label={label} aria-current={abaAtiva===id?"page":undefined} onClick={()=>setAbaAtiva(id)}><Icon size={19}/><span>{display}</span></button>)}
          <p>RELACIONAMENTO E NEGÓCIO</p>
          {[[ "crm","Clientes",Users],["growth","Planejamento",Sparkles],["club","Simulador de clube",Wallet],["finance","Financeiro",Wallet]].map(([id,label,Icon])=><button key={id} aria-current={abaAtiva===id?"page":undefined} onClick={()=>setAbaAtiva(id)}><Icon size={19}/><span>{label}</span></button>)}
          <p>CONFIGURAÇÕES</p>{!demoMode&&<><Link href="/admin/catalogo"><Scissors size={19}/> Catálogo e equipe</Link><Link href="/painel/configuracao"><Settings2 size={19}/> Meu espaço</Link></>}<button onClick={()=>setAbaAtiva("editor")} aria-current={abaAtiva==="editor"?"page":undefined}><LayoutDashboard size={19}/> Identidade visual</button>{demoMode&&<button onClick={()=>setAbaAtiva("setup")} aria-current={abaAtiva==="setup"?"page":undefined}><Settings2 size={19}/> Configurar espaço</button>}
        </nav><button className="workspace-logout" aria-label="Sair" onClick={handleLogout}><FiLogOut size={19}/> Sair</button>
      </aside>
      <section className="workspace-content">
        {/* Topbar */}
        {demoMode&&<p className="workspace-demo-banner" role="status">MODO DEMONSTRAÇÃO · Sem API, conta real ou banco de dados. Alterações de agenda são locais e reiniciam ao recarregar.</p>}
        {isLocalMode&&!demoMode&&<p className="workspace-demo-banner" role="status">SIMULAÇÃO LOCAL · Agenda, clientes, catálogo e identidade são dados simulados neste navegador.</p>}
        <div className="workspace-top"><span className="workspace-breadcrumb">Workspace / Gestão</span><div className="workspace-account">

          {userInfo.avatar ? (
            <img
              src={userInfo.avatar}
              alt="" className="w-10 h-10 rounded-full border border-stone-700 object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-lg font-bold">
              {userInfo.name.charAt(0)}
            </div>
          )}

          <div>
            <p className="font-semibold">{userInfo.name}</p>
            <p className="text-xs text-gray-400">Área profissional</p>
          </div>
        </div>


        </div><header className="workspace-heading"><div><span className="platform-eyebrow">SEU ESPAÇO DE TRABALHO</span><h1>{({crm:"Clientes",growth:"Planejamento",club:"Simulador de clube",finance:"Financeiro",editor:"Identidade visual",setup:"Configure seu espaço"})[abaAtiva]||"Sua agenda"}</h1><p>Organize o dia e acompanhe seu negócio.</p></div><span className="workspace-badge">{isLocalMode?"Dados locais":"Área profissional"}</span></header>
        <div className="workspace-metrics">
          {[["Pendentes",agendamentos.length],["Concluídos",agendamentosConcluidos.length],["Cancelados",agendamentosCancelados.length]].map(([label,count])=><div key={label} className="workspace-metric"><p className="text-xs text-stone-300 break-words">{label}</p><p className="mt-2 text-2xl font-bold text-[#eab77a]">{count}</p></div>)}
        </div>
        {!demoMode&&<div className="mb-5 flex flex-wrap gap-3"><Link href="/admin/catalogo" className="ui-secondary text-sm">Gerenciar catálogo</Link></div>}
        {["pendentes","concluidos","cancelados"].includes(abaAtiva)&&<div className="mb-5 grid gap-3 sm:grid-cols-2"><label className="text-sm text-stone-300">Buscar atendimento<input className="ui-field mt-1" type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Nome, serviço ou telefone"/></label><label className="text-sm text-stone-300">Filtrar por data<input className="ui-field mt-1" type="date" value={day} onChange={e=>setDay(e.target.value)}/></label></div>}
        {confirmAction&&<section aria-label="Confirmar alteração" className="mb-5 rounded-xl border border-stone-600 p-4"><p className="font-semibold">{confirmAction.kind==="cancel"?"Cancelar este atendimento?":"Concluir este atendimento?"}</p><div className="mt-3 flex gap-2"><button className="ui-primary" onClick={async()=>{const action=confirmAction;setConfirmAction(null);await (action.kind==="cancel"?handleCancelar(action.id):handleConcluir(action.id));}}>Confirmar alteração</button><button className="ui-secondary" onClick={()=>setConfirmAction(null)}>Voltar</button></div></section>}
        {notice&&<p role="status" className="mb-4 rounded-xl border border-stone-700 p-3 text-sm">{notice}</p>}
        {loadError&&<div role="alert" className="mb-4 text-red-300"><p>Não foi possível carregar a agenda.</p><button className="ui-secondary mt-2" onClick={()=>atualizarListas(user.token)}>Tentar novamente</button></div>}
        {/* ------------------------------------------------------------------
            ABAS
        ------------------------------------------------------------------ */}

        {/* 🔥 LISTA DE PENDENTES */}
        {abaAtiva === "pendentes" && (
          <>
            <h2 className="text-2xl font-bold mb-4">Agendamentos Pendentes</h2>

            <div className="workspace-appointments">
              {!filterList(agendamentos).length&&!loadError&&<p className="text-stone-300">Nenhum atendimento pendente.</p>}
              {filterList(agendamentos).map((a) => (
                <CardAgendamento
                  demoMode={demoMode || isLocalMode}
                  key={a.id}
                  ag={a}
                  onConcluir={id=>setConfirmAction({id,kind:"complete"})}
                  onCancelar={id=>setConfirmAction({id,kind:"cancel"})}
                />
              ))}
            </div>
          </>
        )}


        {/* 🔥 LISTA DE CONCLUÍDOS */}
        {abaAtiva === "concluidos" && (
          <>
            <h2 className="text-2xl font-bold mb-4">Concluídos</h2>

            <div className="workspace-appointments">
              {!filterList(agendamentosConcluidos).length&&!loadError&&<p className="text-stone-300">Nenhum atendimento concluído.</p>}
              {filterList(agendamentosConcluidos).map((a) => (
                <CardAgendamento demoMode={demoMode || isLocalMode} key={a.id} ag={a} concluido />
              ))}
            </div>
          </>
        )}


        {/* 🔥 LISTA DE CANCELADOS */}
        {abaAtiva === "cancelados" && (
          <>
            <h2 className="text-2xl font-bold mb-4">Cancelados</h2>

            <div className="workspace-appointments">
              {!filterList(agendamentosCancelados).length&&!loadError&&<p className="text-stone-300">Nenhum atendimento cancelado.</p>}
              {filterList(agendamentosCancelados).map((a) => (
                <CardAgendamento demoMode={demoMode || isLocalMode} key={a.id} ag={a} cancelado />
              ))}
            </div>
          </>
        )}


        {/* 🔥 NOVO AGENDAMENTO */}
        {abaAtiva === "novo" && (
          <>
            <h2 className="text-2xl font-bold mb-6">Criar Agendamento</h2>

            <form onSubmit={handleNovoAgendamento} className="max-w-md space-y-4">

              <input
                type="text"
                placeholder="Nome"
                className="w-full p-3 rounded bg-[#1b1916] border border-stone-700"
                value={novoAgendamento.nome}
                onChange={(e) => setNovoAgendamento({ ...novoAgendamento, nome: e.target.value })}
                required
              />

              <input
                type="text"
                placeholder={demoMode?"Telefone fictício (opcional)":"Telefone"}
                className="w-full p-3 rounded bg-[#1b1916] border border-stone-700"
                value={novoAgendamento.telefone}
                onChange={(e) =>
                  setNovoAgendamento({ ...novoAgendamento, telefone: e.target.value })
                }
                required={!demoMode}
              />

              <input
                type="text"
                placeholder="Serviço"
                className="w-full p-3 rounded bg-[#1b1916] border border-stone-700"
                value={novoAgendamento.servico}
                onChange={(e) =>
                  setNovoAgendamento({ ...novoAgendamento, servico: e.target.value })
                }
                required
              />

              <input
                type="date"
                className="w-full p-3 rounded bg-[#1b1916] border border-stone-700"
                value={novoAgendamento.data}
                onChange={(e) =>
                  setNovoAgendamento({ ...novoAgendamento, data: e.target.value })
                }
                required
              />

              <input
                type="time"
                className="w-full p-3 rounded bg-[#1b1916] border border-stone-700"
                value={novoAgendamento.hora}
                onChange={(e) =>
                  setNovoAgendamento({ ...novoAgendamento, hora: e.target.value })
                }
                required
              />

              <button disabled={busy} className="ui-primary w-full">
                Criar
              </button>
            </form>
          </>
        )}
        {["crm","growth","club"].includes(abaAtiva)&&<section className="workspace-module" aria-label="Ferramentas do negócio">{abaAtiva==="crm"&&<ClientDesk clients={isLocalMode?(localClients||[]):null} local={isLocalMode} />}{abaAtiva==="growth"&&<GrowthAssistant brandId="workspace-local" appointments={isLocalMode?allAppointments:null} clients={isLocalMode?(localClients||[]):null} local={isLocalMode} onNavigate={p=>setAbaAtiva(p==="clients"?"crm":"pendentes")}/>} {abaAtiva==="club"&&<ClubDesk/>}</section>}
        {abaAtiva==="finance"&&<section className="workspace-finance" aria-label="Resumo financeiro"><p className="platform-eyebrow">VALORES CALCULADOS DAS RESERVAS</p><h2>Movimento registrado</h2><div className="workspace-finance-grid"><article><small>Valor de atendimentos concluídos</small><strong>{(completedRevenue/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</strong></article><article><small>Valor de reservas ativas</small><strong>{(bookedValue/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</strong></article><article><small>Atendimentos concluídos</small><strong>{agendamentosConcluidos.length}</strong></article></div><p>Os valores usam o preço cadastrado no serviço. Nenhum pagamento é processado nesta versão local.</p></section>}
        {abaAtiva==="editor"&&<WorkspaceBrandEditor initial={currentWorkspace||(demoMode?editorSeed:null)} workspaceId={currentWorkspace?.id}/>}{abaAtiva==="setup"&&demoMode&&<DemoOnboarding onFinish={value=>{setEditorSeed(value);setAbaAtiva("editor");}}/>}
      </section>
    </main>
  );
}

/* ======================================================================
   COMPONENTE: CARD DE AGENDAMENTO (BONITO + PREMIUM)
====================================================================== */
function CardAgendamento({ ag, onConcluir, onCancelar, concluido, cancelado, demoMode }) {
  return (
    <div className="workspace-appointment">

      <div className="workspace-slot"><strong>{ag.time}</strong><small>{String(ag.date).slice(0,10).split("-").reverse().join("/")}</small></div><div className="workspace-client"><p className="text-lg font-bold">{ag.name}</p>
      <p className="text-gray-400 text-sm">{ag.service}</p>

      <div className="mt-2 text-gray-300">
        <p>Data: {String(ag.date).slice(0,10).split("-").reverse().join("/")}</p>
        <p>Horário: {ag.time}</p>
      </div>

      </div>{/* AÇÕES */}
      <div className="workspace-card-actions">

        {/* WhatsApp */}
        {!demoMode&&<><a
          href={`https://wa.me/55${ag.phone}?text=Olá%20${ag.name},%20seu%20horário%20está%20confirmado!`}
          target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"
          className="p-2 rounded bg-green-600 hover:bg-green-700"
        >
          <FiMessageSquare size={20} />
        </a>

        {/* Ligar */}
        <a aria-label="Ligar" href={`tel:${ag.phone}`} className="p-2 rounded bg-blue-600 hover:bg-blue-700">
          <FiPhone size={20} />
        </a></>}

        {/* Botões de status */}
        {!concluido && !cancelado && (
          <>
            <button
              aria-label="Concluir agendamento"
              onClick={() => onConcluir(ag.id)}
              className="p-2 rounded bg-[#eab77a] !text-[#17130e] hover:bg-orange-700"
            >
              <FiCheck size={20} />
            </button>

            <button
              aria-label="Cancelar agendamento"
              onClick={() => onCancelar(ag.id)}
              className="p-2 rounded bg-red-600 hover:bg-red-700"
            >
              <FiX size={20} />
            </button>
          </>
        )}

        {concluido && <span className="text-green-500 font-bold">Concluído</span>}
        {cancelado && <span className="text-red-500 font-bold">Cancelado</span>}
      </div>
    </div>
  );
}
