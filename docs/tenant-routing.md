# SUB-01.1 / SUB-01.2 — initial routing qualification
Development only. No DNS purchase, production changes, or database migration.
Run Node 22: npm ci && npm test; npm run dev (NEXT_PUBLIC_APP_MODE=local).
Local host examples: http://luiz.localhost:3000, http://matheus.localhost:3000, http://imperial.localhost:3000. Portal http://localhost:3000 or http://app.localhost:3000.
Hosted preview: use /b/luiz, /b/matheus and /b/imperial; wildcard DNS is not configured. If NEXT_PUBLIC_ROOT_DOMAIN is unset, strict routing is limited to local hosts to preserve existing Vercel aliases. Set NEXT_PUBLIC_ROOT_DOMAIN explicitly for a configured root.
Fixtures are synthetic, read-only, isolated by slug, and deliberately cannot book. Unknown profile returns local adapter 404 (client page may return HTTP 200 before hydration). Host-based routes reject cross-tenant paths and protected/booking routes. API mode returns 503 on tenant hosts until the backend is qualified. This is not real tenant isolation; do not activate commercial reservations.
Remaining: real API workspace scoping, host-aware auth and booking, mock independent calendars, HTTP 404 at SSR, cache qualification, SEO, DNS/TLS and complete E2E.

The real integration matrix now pins one API develop merge SHA: e58a0288578bd141e4ad059df78ba1082ba68cff. It is a legacy single-chair integration baseline, not multi-tenant booking. Direct tenant-specific requests are blocked in API mode until qualification. Public fixture addresses never fall back to the legacy local agenda.
