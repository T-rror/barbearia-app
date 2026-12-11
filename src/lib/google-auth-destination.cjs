/** Choose an internal route after server-authenticated Google sign-in. */
function googleAuthDestination(profile, { professional = false, resume = false, returnPath = "", legacyBooking = false } = {}) {
  const role = profile?.role;
  if (!["CLIENTE", "BARBEIRO", "ADMIN"].includes(role)) throw new Error("Perfil inválido");
  if (professional) return "/painel/configuracao";
  if (resume && /^\/b\/[a-z0-9]+(?:-[a-z0-9]+)*\/agendar$/.test(returnPath)) return returnPath;
  if (Array.isArray(profile.memberships) && profile.memberships.some(m => m.role === "OWNER")) return "/painel/configuracao";
  if (role === "CLIENTE") return legacyBooking ? "/agendamento" : "/meus-agendamentos";
  return "/admin";
}

module.exports = { googleAuthDestination };
