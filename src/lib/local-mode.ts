// @ts-nocheck -- migrated to TypeScript; detailed typing is staged per module.
import { getDemoProfile } from "./tenant-fixtures.cjs";
import { isTenantSlug } from "./tenant-host.cjs";
const APP_KEY = "barbearia-local-v1";
// The app is mock-first for local development. Live API access is opt-in.
export const isLocalMode = process.env.NEXT_PUBLIC_APP_MODE !== "api";

const uid = () => globalThis.crypto?.randomUUID?.() || `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const today = () => {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  return Object.fromEntries(parts.map(({ type, value }) => [type, value]));
};
const defaultServices = () => [
  { id: uid(), name: "Corte clássico", priceCents: 5000, durationMinutes: 40, active: true },
  { id: uid(), name: "Degradê", priceCents: 6000, durationMinutes: 45, active: true },
  { id: uid(), name: "Corte + barba", priceCents: 8500, durationMinutes: 60, active: true },
];
const defaultProfessionals = () => ["Mateus", "Gabriel", "Lucas"].map(name => ({ id: uid(), name, active: true }));
const defaultState = () => ({
  users: [],
  workspaces: [{
    id: uid(), name: "Barbearia da Neguinha", slug: "barbearia-da-neguinha", timezone: "America/Sao_Paulo", status: "PUBLISHED",
    ownerId: null, type: "Equipe", brand: { name: "Barbearia da Neguinha", tag: "Seu momento. Seu melhor corte.", city: "Campinas • SP", bg: "#f5f2eb", surface: "#ffffff", text: "#28251e", muted: "#625d54", accent: "#234e39", on: "#ffffff", photo: "/imagens/corte1.jpg", font: "Georgia, serif", layout: "editorial" },
    services: defaultServices(), professionals: defaultProfessionals(), createdAt: new Date().toISOString(),
  }],
  appointments: [],
});

function read() {
  if (typeof window === "undefined") return defaultState();
  try {
    const value = JSON.parse(localStorage.getItem(APP_KEY) || "null");
    if (value && Array.isArray(value.users) && Array.isArray(value.workspaces) && Array.isArray(value.appointments)) return value;
  } catch {}
  const value = defaultState();
  write(value);
  return value;
}
function write(value) {
  if (typeof window !== "undefined") localStorage.setItem(APP_KEY, JSON.stringify(value));
  return value;
}
const activeSlug = () => typeof window === "undefined" ? "barbearia-da-neguinha" : localStorage.getItem(`${APP_KEY}:workspace`) || "barbearia-da-neguinha";
export function setActiveWorkspace(slug) {
  if (typeof window !== "undefined" && slug) localStorage.setItem(`${APP_KEY}:workspace`, slug);
}
const workspaceFor = (state, slug = activeSlug()) => state.workspaces.find(w => w.slug === slug) || state.workspaces.find(w => w.status === "PUBLISHED") || state.workspaces[0];
function tokenUser(config) {
  const header = config.headers?.Authorization || config.headers?.authorization;
  if (!header) return null;
  try {
    const payload = header.replace(/^Bearer\s+/i, "").split(".")[1];
    const bytes = Uint8Array.from(atob(payload), char => char.charCodeAt(0));
    const info = JSON.parse(new TextDecoder().decode(bytes));
    if (info.exp <= Date.now() / 1000) return null;
    return read().users.find(user => user.id === info.id) || null;
  } catch { return null; }
}
function makeToken(user) {
  const payload = JSON.stringify({ id: user.id, name: user.name, email: user.email, role: user.role, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30 });
  const bytes = new TextEncoder().encode(payload);
  const encoded = btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(""));
  return `local.${encoded}.browser-only`;
}
async function hashPassword(password, salt) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}:${password}`));
  return Array.from(new Uint8Array(bytes), value => value.toString(16).padStart(2, "0")).join("");
}
function publicUser(user) {
  if (!user) return null;
  const { password, passwordHash, passwordSalt, ...safe } = user;
  return safe;
}
function payloadOf(config) {
  if (!config.data) return {};
  if (typeof config.data === "string") { try { return JSON.parse(config.data); } catch { return {}; } }
  return config.data;
}
function routeOf(config) {
  const url = new URL(config.url || "/", "http://local");
  for (const [key, value] of Object.entries(config.params || {})) if (value != null) url.searchParams.set(key, value);
  return `${url.pathname}${url.search}`;
}
function saveState(state) { write(state); return state; }
function ensureSlugFree(state, slug, currentId) { return !state.workspaces.some(w => w.slug === slug && w.id !== currentId); }
function activeAppointments(state) { return state.appointments.filter(item => item.workspaceSlug === activeSlug()); }
function groupAppointments(list) {
  return { pendentes: list.filter(a => a.status === "PENDENTE"), concluidos: list.filter(a => a.status === "CONCLUIDO"), cancelados: list.filter(a => a.status === "CANCELADO") };
}
function setAppointmentStatus(state, item, status) {
  item.status = status;
  if (status === "CANCELADO") item.cancelAt = new Date().toISOString();
  if (status === "CONCLUIDO") item.concludedAt = new Date().toISOString();
  saveState(state);
  return item;
}
function errorResponse(config, status, message) {
  const error = new Error(message);
  error.config = config;
  error.response = { data: { statusCode: status, message }, status, statusText: "Local mock error", headers: {}, config };
  error.isAxiosError = true;
  throw error;
}

async function handle(config) {
  const state = read();
  const method = (config.method || "get").toUpperCase();
  const route = routeOf(config);
  const [path, search = ""] = route.split("?");
  const parts = path.split("/").filter(Boolean).map(decodeURIComponent);
  const body = payloadOf(config);
  const user = tokenUser(config);
  // Public fixture addresses and unknown selected workspaces must never fall back to another agenda.
  if (["catalog","appointment"].includes(parts[0]) && (getDemoProfile(activeSlug()) || !state.workspaces.some(w=>w.slug===activeSlug()))) errorResponse(config,404,"Agenda não disponível neste espaço.");
  const workspace = workspaceFor(state);
  const requireUser = () => { if (!user) errorResponse(config, 401, "Entre para continuar."); return user; };
  const requireStaff = () => { const current = requireUser(); if (!["ADMIN", "BARBEIRO"].includes(current.role)) errorResponse(config, 403, "Acesso restrito à equipe."); return current; };
  const requireOwner = () => { const current = requireUser(); const owned = state.workspaces.find(w => w.ownerId === current.id && w.slug === activeSlug()) || state.workspaces.find(w => w.ownerId === current.id); if (!owned) errorResponse(config, 403, "Crie seu espaço para continuar."); return owned; };

  if (parts[0] === "auth" && parts[1] === "signup" && method === "POST") {
    const email = String(body.email || "").trim().toLowerCase();
    if (state.users.some(item => item.email === email)) errorResponse(config, 409, "Já existe uma conta com esse e-mail.");
    const role = body.accountType === "PROFESSIONAL" ? "ADMIN" : "CLIENTE";
    const salt = uid();
    const account = { id: uid(), name: String(body.name || "").trim(), phone: String(body.phone || ""), email, passwordHash: await hashPassword(String(body.password || ""), salt), passwordSalt: salt, role, createdAt: new Date().toISOString() };
    if (!account.name || !email || String(body.password || "").length < 8) errorResponse(config, 400, "Confira os dados informados.");
    state.users.push(account); saveState(state);
    return publicUser(account);
  }
  if (parts[0] === "auth" && parts[1] === "signin" && method === "POST") {
    const account = state.users.find(item => item.email === String(body.email || "").trim().toLowerCase());
    const matches = account && account.passwordHash === await hashPassword(String(body.password || ""), account.passwordSalt);
    if (!matches) errorResponse(config, 401, "E-mail ou senha incorretos.");
    return { accessToken: makeToken(account), role: account.role };
  }
  if (parts[0] === "auth" && parts[1] === "me" && method === "GET") {const user=requireUser();return {...publicUser(user),memberships:state.workspaces.filter(w=>w.ownerId===user.id&&w.status!=="SUSPENDED").map(w=>({role:"OWNER",workspace:{id:w.id,name:w.name,slug:w.slug}}))};}
  if (parts[0] === "auth" && parts[1] === "check-email" && method === "POST") return { exists: state.users.some(item => item.email === String(body.email || "").toLowerCase()) };

  if (parts[0] === "workspaces" && parts.length === 2 && parts[1] === "mine" && method === "GET") {
    const current = requireUser();
    return state.workspaces.filter(w => w.ownerId === current.id);
  }
  if (parts[0] === "workspaces" && parts.length === 1 && method === "POST") {
    const current = requireUser();
    const slug = String(body.slug || "").toLowerCase();
    if (!String(body.name || "").trim() || !isTenantSlug(slug)) errorResponse(config, 400, "Confira o nome e o endereço.");
    if (getDemoProfile(slug) || !ensureSlugFree(state, slug)) errorResponse(config, 409, "Este endereço já está em uso.");
    const item = { id: uid(), name: String(body.name).trim(), slug, timezone: "America/Sao_Paulo", status: "DRAFT", ownerId: current.id, type: "Equipe", brand: { id:"urban", name: String(body.name).trim(), tag:"Seu momento de cuidado começa aqui.", accent:"#F3A45B", photo:"", logo:"", font:"sans-serif", layout:"compact" }, services: defaultServices(), professionals: defaultProfessionals(), createdAt: new Date().toISOString() };
    state.workspaces.push(item); saveState(state); setActiveWorkspace(slug); return item;
  }
  if (parts[0] === "workspaces" && parts.length === 3 && parts[2] === "publish" && method === "PATCH") {
    const current = requireUser();
    const item = state.workspaces.find(w => w.id === parts[1] && w.ownerId === current.id);
    if (!item) errorResponse(config, 404, "Espaço não encontrado.");
    item.status = "PUBLISHED"; saveState(state); return { success: true };
  }
  if (parts[0] === "public" && parts[1] === "barbershops" && method === "GET") {
    const fixture = getDemoProfile(parts[2]);
    if (fixture) return fixture;
    const item = state.workspaces.find(w => w.slug === parts[2] && w.status === "PUBLISHED");
    if (!item) errorResponse(config, 404, "Perfil não encontrado.");
    return { id:item.id,slug:item.slug,name:item.name,status:item.status,brand:item.brand,services:item.services.filter(s=>s.active!==false),professionals:item.professionals.filter(p=>p.active!==false),bookingEnabled:true };
  }
  if (parts[0] === "local" && parts[1] === "clients" && method === "GET") {
    const current = requireOwner();
    return state.users.filter(person => person.role === "CLIENTE").map(person => {
      const visits = state.appointments.filter(a => a.workspaceSlug === current.slug && a.userId === person.id);
      if (!visits.length) return null;
      const last = visits.map(a => a.date).sort().at(-1);
      const days = last ? Math.max(0, Math.floor((Date.now() - new Date(`${last}T12:00:00-03:00`).getTime()) / 86400000)) : Math.floor((Date.now() - new Date(person.createdAt).getTime()) / 86400000);
      return { id: person.id, name: person.name, days, visits: visits.length, contact: false, plan: false };
    }).filter(Boolean).sort((a,b) => a.name.localeCompare(b.name, "pt-BR"));
  }
  if (parts[0] === "workspaces" && parts.length === 3 && parts[2] === "brand" && method === "PATCH") {
    const current = requireUser();
    const item = state.workspaces.find(w => w.id === parts[1] && w.ownerId === current.id);
    if (!item) errorResponse(config, 404, "Espaço não encontrado.");
    item.name=String(body.name||item.name).trim(); item.brand = { ...item.brand, ...body, name: item.name };
    saveState(state); return item;
  }

  if (parts[0] === "workspaces" && parts[2] === "catalog") {
    const current = requireUser();
    const item = state.workspaces.find(w => w.id === parts[1] && w.ownerId === current.id);
    if (!item) errorResponse(config, 404, "Espaço não encontrado.");
    if (parts.length === 3 && method === "GET") return {services:item.services.filter(s=>!s.deletedAt),professionals:item.professionals};
    const key=parts[3]==="services"?"services":parts[3]==="professionals"?"professionals":null;
    if(!key)errorResponse(config,404,"Catálogo indisponível.");
    if(parts.length===4&&method==="POST"){const entry={id:uid(),active:true,...body};item[key].push(entry);saveState(state);return entry;}
    const entry=item[key].find(v=>v.id===parts[4]&&!v.deletedAt);
    if(!entry)errorResponse(config,404,"Item não encontrado.");
    if(method==="PATCH"){Object.assign(entry,body);saveState(state);return {success:true};}
    if(method==="DELETE"&&key==="services"){entry.active=false;entry.deletedAt=new Date().toISOString();saveState(state);return {success:true};}
  }
  if (parts[0] === "catalog" && method === "GET") {
    const current = parts[1] === "admin" ? requireStaff() : null;
    const ownerWorkspace = current ? (state.workspaces.find(w => w.ownerId === current.id) || workspace) : workspace;
    const key = parts.includes("professionals") ? "professionals" : "services";
    const values = ownerWorkspace[key] || [];
    return values.filter(value => parts[1] === "admin" || value.active !== false);
  }
  if (parts[0] === "catalog" && method === "POST") {
    const ownerWorkspace = requireOwner();
    const key = parts[1] === "professionals" ? "professionals" : "services";
    const item = { id: uid(), active: true, ...body };
    ownerWorkspace[key].push(item); saveState(state); return item;
  }
  if (parts[0] === "catalog" && method === "PATCH") {
    const ownerWorkspace = requireOwner();
    const key = parts.includes("professionals") ? "professionals" : "services";
    const item = ownerWorkspace[key].find(value => value.id === parts.at(-1));
    if (!item) errorResponse(config, 404, "Item não encontrado.");
    Object.assign(item, body); saveState(state); return { success: true };
  }

  if (parts[0] === "appointment") {
    if (parts[1] === "by-date" && method === "GET") {
      const date = parts[2];
      const params = new URLSearchParams(search);
      return activeAppointments(state).filter(a => a.date === date && a.status !== "CANCELADO" && (!params.get("professional") || !a.professional || a.professional === params.get("professional"))).map(a => ({ time: a.time, professional: a.professional }));
    }
    if (parts[1] === "check" && method === "GET") {
      const params = new URLSearchParams(search);
      return { exists: activeAppointments(state).some(a => a.date === params.get("date") && a.time === params.get("time") && a.status !== "CANCELADO" && (!params.get("professional") || !a.professional || a.professional === params.get("professional"))) };
    }
    if (parts.length === 1 && method === "GET") {
      requireStaff(); return groupAppointments(activeAppointments(state));
    }
    if (parts[1] === "mine" && parts.length === 2 && method === "GET") {
      const current = requireUser(); return activeAppointments(state).filter(a => a.userId === current.id).sort((a,b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
    }
    if (parts[1] === "mine" && parts.length === 4 && method === "PATCH") {
      const current = requireUser(); const item = state.appointments.find(a => a.id === parts[2] && a.workspaceSlug === activeSlug() && a.userId === current.id && a.status === "PENDENTE");
      if (!item) errorResponse(config, 404, "Reserva pendente não encontrada.");
      if (parts[3] === "cancel") { setAppointmentStatus(state, item, "CANCELADO"); return { success: true }; }
      if (parts[3] === "reschedule") { const clash = activeAppointments(state).some(a => a.id !== item.id && a.date === body.date && a.time === body.time && a.status !== "CANCELADO"); if (clash) errorResponse(config, 409, "Horário indisponível."); item.date = body.date; item.time = body.time; saveState(state); return { success: true }; }
    }
    if (parts[1] === "admin" && method === "POST" || parts.length === 1 && method === "POST") {
      const current = requireUser(); const profile = parts[1] === "admin" ? requireOwner() : workspace;
      const clash = state.appointments.some(a => a.workspaceSlug === profile.slug && a.date === body.date && a.time === body.time && a.status !== "CANCELADO" && (!body.professional || !a.professional || a.professional === body.professional));
      if (clash) errorResponse(config, 409, "Horário indisponível.");
      const selectedService = profile.services.find(s => s.name === body.service || s.id === body.service);
      const item = { id: uid(), workspaceSlug: profile.slug, userId: parts[1] === "admin" ? null : current.id, name: parts[1] === "admin" ? body.name : current.name, phone: parts[1] === "admin" ? body.phone : current.phone, service: selectedService?.name || body.service, priceCents: selectedService?.priceCents || 0, professional: body.professional || "", date: body.date, time: body.time, status: "PENDENTE", createdAt: new Date().toISOString() };
      state.appointments.push(item); saveState(state); return item;
    }
    if (parts.length === 3 && method === "PATCH") {
      requireOwner(); const item = state.appointments.find(a => a.id === parts[1] && a.workspaceSlug === activeSlug() && a.status === "PENDENTE");
      if (!item) errorResponse(config, 404, "Atendimento não encontrado.");
      if (parts[2] === "cancelar") return setAppointmentStatus(state, item, "CANCELADO");
      if (parts[2] === "concluir") return setAppointmentStatus(state, item, "CONCLUIDO");
    }
  }
  errorResponse(config, 404, `Rota local não implementada: ${method} ${path}`);
}

export async function localAxiosAdapter(config) {
  await Promise.resolve();
  const data = await handle(config);
  return { data, status: 200, statusText: "OK", headers: { "x-local-mode": "true" }, config };
}

export function localRegister(data, role = "CLIENTE") {
  const config = { method: "post", url: "/auth/signup", data: { ...data, accountType: role === "BARBEIRO" ? "PROFESSIONAL" : "CLIENT" }, headers: {} };
  return handle(config);
}

export function saveLocalWorkspaceBrand(workspaceId, brand) {
  const state = read(); const current = tokenUser({ headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` } });
  const item = state.workspaces.find(w => w.id === workspaceId && w.ownerId === current?.id);
  if (!item) throw new Error("Crie um espaço antes de personalizar a marca.");
  item.name=String(brand.name||item.name).trim(); item.brand = { ...item.brand, ...brand, name: item.name }; saveState(state); return item;
}

export function getLocalModeInfo() {
  return { enabled: isLocalMode, workspaceSlug: activeSlug() };
}
