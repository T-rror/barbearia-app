"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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

export default function AdminPage() {
  const [user, setUser] = useState(null);
  const [userInfo, setUserInfo] = useState({ name: "", avatar: "" });

  const [abaAtiva, setAbaAtiva] = useState("pendentes");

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
    const token = localStorage.getItem("token");
    if (!token) return (window.location.href = "/signin");

    const payload = decodeJWT(token);
    if (!payload || !["ADMIN", "BARBEIRO"].includes(payload.role) || !Number.isFinite(payload.exp) || payload.exp * 1000 <= Date.now()) return (window.location.href = "/signin");

    setUserInfo({
      name: payload?.name || "Admin",
      avatar: payload?.avatar || "",
    });

    setUser({ token });

    setLoading(true);
    atualizarListas(token).finally(() => setLoading(false));
  }, []);

  // Criar agendamento
  const handleNovoAgendamento = async (e) => {
    e.preventDefault();
    if(busy) return;
    setBusy(true); setNotice('');

    try {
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

      setNotice("Agendamento criado com sucesso!");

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
      await concluirAgendamento(id, user.token);
      atualizarListas(user.token);
    } catch {
      setNotice("Não foi possível concluir o atendimento.");
    }
  };

  // Cancelar
  const handleCancelar = async (id) => {
    try {
      await cancelarAgendamento(id, user.token);
      atualizarListas(user.token);
    } catch {
      setNotice("Não foi possível cancelar o atendimento.");
    }
  };

  // Logout
  const handleLogout = () => {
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
    <main className="bg-[#10100f] min-h-svh flex flex-col sm:flex-row">

      {/* ------------------------------------------------------------------
          SIDEBAR
      ------------------------------------------------------------------ */}
      <aside className="bg-[#1b1916] border-b sm:border-b-0 sm:border-r border-stone-800 flex sm:flex-col items-center justify-around sm:justify-start px-2 py-3 sm:py-6 gap-2 sm:gap-4 sm:w-20">

        {/* Ícones da sidebar */}
        <button
          className={`p-3 rounded-xl ${abaAtiva === "pendentes" ? "bg-[#eab77a] !text-[#17130e]" : "bg-[#1b1916]"} text-white`}
          aria-label="Pendentes"
          onClick={() => setAbaAtiva("pendentes")}
        >
          <FiClock size={20} />
        </button>

        <button
          className={`p-3 rounded-xl ${abaAtiva === "novo" ? "bg-[#eab77a] !text-[#17130e]" : "bg-[#1b1916]"} text-white`}
          aria-label="Novo agendamento"
          onClick={() => setAbaAtiva("novo")}
        >
          <FiPlus size={20} />
        </button>

        <button
          className={`p-3 rounded-xl ${abaAtiva === "concluidos" ? "bg-[#eab77a] !text-[#17130e]" : "bg-[#1b1916]"} text-white`}
          aria-label="Concluídos"
          onClick={() => setAbaAtiva("concluidos")}
        >
          <FiCheck size={20} />
        </button>

        <button
          className={`p-3 rounded-xl ${abaAtiva === "cancelados" ? "bg-[#eab77a] !text-[#17130e]" : "bg-[#1b1916]"} text-white`}
          aria-label="Cancelados"
          onClick={() => setAbaAtiva("cancelados")}
        >
          <FiX size={20} />
        </button>

        <div className="flex-grow" />

        {/* Logout */}
        <button
          aria-label="Sair"
          onClick={handleLogout}
          className="p-3 rounded-xl bg-red-600 text-white hover:bg-red-700"
        >
          <FiLogOut size={20} />
        </button>
      </aside>

      {/* ------------------------------------------------------------------
          CONTEÚDO
      ------------------------------------------------------------------ */}
      <section className="min-w-0 flex-1 text-white p-4 sm:p-8 lg:p-10">

        {/* Topbar */}
        <div className="flex justify-end items-center gap-3 mb-6">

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
            <p className="text-xs text-gray-400">Administrador</p>
          </div>
        </div>


        <header className="mb-7"><p className="text-xs font-bold uppercase tracking-widest text-[#eab77a]">Área profissional</p><h1 className="mt-2 text-3xl font-bold">Sua agenda</h1><p className="mt-2 text-sm text-stone-300">Acompanhe e organize os atendimentos.</p></header>
        <div className="mb-7 grid grid-cols-3 gap-2 sm:gap-4">
          {[["Pendentes",agendamentos.length],["Concluídos",agendamentosConcluidos.length],["Cancelados",agendamentosCancelados.length]].map(([label,count])=><div key={label} className="min-w-0 rounded-2xl border border-stone-700 bg-[#1b1916] p-3 sm:p-5"><p className="text-xs text-stone-300 break-words">{label}</p><p className="mt-2 text-2xl font-bold text-[#eab77a]">{count}</p></div>)}
        </div>
        <div className="mb-5 flex flex-wrap gap-3"><Link href="/admin/catalogo" className="ui-secondary text-sm">Gerenciar catálogo</Link></div>
        {abaAtiva!=="novo"&&<div className="mb-5 grid gap-3 sm:grid-cols-2"><label className="text-sm text-stone-300">Buscar atendimento<input className="ui-field mt-1" type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Nome, serviço ou telefone"/></label><label className="text-sm text-stone-300">Filtrar por data<input className="ui-field mt-1" type="date" value={day} onChange={e=>setDay(e.target.value)}/></label></div>}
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

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {!filterList(agendamentos).length&&!loadError&&<p className="text-stone-300">Nenhum atendimento pendente.</p>}
              {filterList(agendamentos).map((a) => (
                <CardAgendamento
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

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {!filterList(agendamentosConcluidos).length&&!loadError&&<p className="text-stone-300">Nenhum atendimento concluído.</p>}
              {filterList(agendamentosConcluidos).map((a) => (
                <CardAgendamento key={a.id} ag={a} concluido />
              ))}
            </div>
          </>
        )}


        {/* 🔥 LISTA DE CANCELADOS */}
        {abaAtiva === "cancelados" && (
          <>
            <h2 className="text-2xl font-bold mb-4">Cancelados</h2>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {!filterList(agendamentosCancelados).length&&!loadError&&<p className="text-stone-300">Nenhum atendimento cancelado.</p>}
              {filterList(agendamentosCancelados).map((a) => (
                <CardAgendamento key={a.id} ag={a} cancelado />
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
                placeholder="Telefone"
                className="w-full p-3 rounded bg-[#1b1916] border border-stone-700"
                value={novoAgendamento.telefone}
                onChange={(e) =>
                  setNovoAgendamento({ ...novoAgendamento, telefone: e.target.value })
                }
                required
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
      </section>
    </main>
  );
}

/* ======================================================================
   COMPONENTE: CARD DE AGENDAMENTO (BONITO + PREMIUM)
====================================================================== */
function CardAgendamento({ ag, onConcluir, onCancelar, concluido, cancelado }) {
  return (
    <div className="bg-[#1b1916] border border-stone-700 p-4 rounded-xl shadow-xl">

      <p className="text-lg font-bold">{ag.name}</p>
      <p className="text-gray-400 text-sm">{ag.service}</p>

      <div className="mt-2 text-gray-300">
        <p>Data: {String(ag.date).slice(0,10).split("-").reverse().join("/")}</p>
        <p>Horário: {ag.time}</p>
      </div>

      {/* AÇÕES */}
      <div className="flex justify-between items-center mt-4">

        {/* WhatsApp */}
        <a
          href={`https://wa.me/55${ag.phone}?text=Olá%20${ag.name},%20seu%20horário%20está%20confirmado!`}
          target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"
          className="p-2 rounded bg-green-600 hover:bg-green-700"
        >
          <FiMessageSquare size={20} />
        </a>

        {/* Ligar */}
        <a aria-label="Ligar" href={`tel:${ag.phone}`} className="p-2 rounded bg-blue-600 hover:bg-blue-700">
          <FiPhone size={20} />
        </a>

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
