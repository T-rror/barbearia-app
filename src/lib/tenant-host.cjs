const RESERVED = new Set(['app','www','api','admin','assets','static','cdn','mail','smtp','ftp','status','support','suporte','auth','login','dashboard','painel','root','localhost']);
function isTenantSlug(value) {
  return typeof value === 'string' && value.length <= 63 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && !RESERVED.has(value);
}
function normalizeHost(value) {
  if (typeof value !== 'string' || value.length > 260 || value !== value.trim()) return null;
  const match = /^([a-z0-9.-]+)(?::([0-9]{1,5}))?$/i.exec(value);
  if (!match || (match[2] && (+match[2] < 1 || +match[2] > 65535))) return null;
  const host = match[1].toLowerCase().replace(/\.$/, '');
  if (host.length > 253 || !host.split('.').every(part => part.length <= 63 && /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(part))) return null;
  return host;
}
function resolveHost(rawHost, rawRoot = 'localhost', portalHosts = []) {
  const host = normalizeHost(rawHost), root = normalizeHost(rawRoot);
  if (!host || !root) return {kind:'invalid'};
  if (host === root || host === 'app.' + root || host === 'www.' + root || (root === 'localhost' && host === '127.0.0.1') || portalHosts.some(value => value && normalizeHost(value) === host)) return {kind:'portal'};
  if (!host.endsWith('.' + root)) return {kind:'invalid'};
  const slug = host.slice(0, -root.length - 1);
  return isTenantSlug(slug) ? {kind:'tenant',slug} : {kind:'invalid'};
}
function tenantRoute(slug, pathname) {
  if (!isTenantSlug(slug)) return {kind:'reject'};
  if (pathname === '/') return {kind:'rewrite',pathname:'/b/'+slug};
  if (pathname === '/b/'+slug || pathname === '/b/'+slug+'/' || pathname.startsWith('/_next/static/') || pathname === '/_next/image' || pathname.startsWith('/imagens/') || pathname === '/favicon.ico') return {kind:'pass'};
  return {kind:'reject'};
}
module.exports = {isTenantSlug,normalizeHost,resolveHost,tenantRoute};
