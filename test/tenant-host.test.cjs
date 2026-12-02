const test = require('node:test');
const assert = require('node:assert/strict');
const {isTenantSlug, normalizeHost, resolveHost, tenantRoute} = require('../src/lib/tenant-host.cjs');
test('portal root, reserved app and www, localhost IP and preview alias', () => {
 for (const host of ['LOCALHOST:3000','app.localhost:3000','www.localhost','127.0.0.1:3000','preview.vercel.app']) assert.deepEqual(resolveHost(host,'localhost',['preview.vercel.app']),{kind:'portal'});
});
test('three tenants resolve independently under localhost and configured root', () => {
 for (const slug of ['luiz','matheus','imperial']) for (const root of ['localhost','example.test']) assert.deepEqual(resolveHost(`${slug}.${root}:3000`,root),{kind:'tenant',slug});
});
test('invalid, foreign, nested and operational hosts fail closed', () => {
 for (const host of ['api.localhost','admin.localhost','cdn.localhost','x.y.localhost','luiz.localhost.evil.test','evil.test','-luiz.localhost','luiz-.localhost','luiz..localhost','luiz.localhost:65536','user@luiz.localhost','luiz.localhost,evil.test','luiz.localhost/path',' luiz.localhost']) assert.deepEqual(resolveHost(host),{kind:'invalid'},host);
});
test('DNS slug length, casing and reserved names', () => {
 assert.equal(isTenantSlug('a'.repeat(63)),true); for (const slug of ['a'.repeat(64),'Admin','admin','api','a--b','a.b','a/b','']) assert.equal(isTenantSlug(slug),false,slug);
 assert.equal(normalizeHost('Luiz.Localhost.:3000'),'luiz.localhost');
});
test('root rewrites internally; own profile and assets pass', () => {
 assert.deepEqual(tenantRoute('luiz','/'),{kind:'rewrite',pathname:'/b/luiz'}); for(const path of ['/b/luiz','/b/luiz/','/_next/static/a.js','/_next/image','/imagens/corte1.jpg','/favicon.ico']) assert.deepEqual(tenantRoute('luiz',path),{kind:'pass'});
});
test('cross tenant, admin, booking and authentication blocked pending API qualification', () => {
 for (const path of ['/b/matheus','/admin','/agendamento','/signin','/api/users','/b/luiz/extra']) assert.deepEqual(tenantRoute('luiz',path),{kind:'reject'});
});
