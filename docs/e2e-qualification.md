# E2E qualification: PR #11

Goal: 100% documented route/journey coverage and 100% passing mandatory tests. Not a claim of 100% instrumented line/branch coverage.

## Architecture
CI uses mock Playwright on Chromium desktop/mobile and Firefox. Real API workflow runs a matrix of three isolated PostgreSQL 16 instances, each with a pinned API commit. Onboarding and catalog: b58a40ca0183f27e37dc7fa45c712c62dc2c1307. Booking and customer history: 0f1dbb6b5cf999f9a913d2b832bace17d9ad52ce. API repositories are read-only for this work. No live data or production credentials. Backend branches diverge: onboarding revision lacks /appointment/check and /appointment/mine; booking revision lacks workspace/catalog schema. A unified backend is an explicit blocker for a full combined end-to-end run.

## Route inventory (test existence, not pass status)
| Route | Mock coverage | Real coverage |
|---|---|---|
| / | Navigation, axe, responsive | Not a data route |
| /signin | Invalid/valid/password | Booking/catalog login |
| /signup | Mismatch and success | Pending dedicated UI signup (API signup + UI login covered) |
| /agendamento | Valid/error/conflict/closing | Booking |
| /meus-agendamentos | History/change/cancel | Booking |
| /admin | Role/create/complete/cancel | Booking create/complete |
| /admin/catalogo | Role rejection | Catalog CRUD subset |
| /catalogo | Catalog read | Catalog |
| /comece | Signup/workspace | Onboarding |
| /painel/configuracao | Workspace publish | Onboarding |
| /b/[slug] | Public profile | Onboarding |
| /demo | Themes, booking simulation, editor, growth, responsive | Intentionally local; no real API |

## Run locally
Requires Node version from .nvmrc, Git, Docker and free ports 3000/3001/5432. Use a fresh isolated Postgres container (do not reuse a production DB):
```sh
docker run --rm -d --name barber-e2e-db -e POSTGRES_USER=barbearia -e POSTGRES_PASSWORD=local_dev_only -e POSTGRES_DB=barbearia_dev -p 127.0.0.1:5432:5432 postgres:16
git clone https://github.com/T-rror/barbearia-api.git ../barbearia-api-e2e
git -C ../barbearia-api-e2e checkout --detach b58a40ca0183f27e37dc7fa45c712c62dc2c1307
export DATABASE_URL='postgresql://barbearia:local_dev_only@localhost:5432/barbearia_dev?schema=public'
export JWT_SECRET=ci-fixture-not-for-production PORT=3001 CORS_ORIGINS=http://127.0.0.1:3000,http://localhost:3000
(cd ../barbearia-api-e2e && npm ci && npm exec -- prisma migrate deploy && npm run build && npm run start:prod)
```
In a second terminal at frontend root:
```sh
export NEXT_PUBLIC_API_URL=http://localhost:3001
npm ci && npm run check
npm install --prefix e2e --no-audit --no-fund
(cd e2e && npx playwright install chromium firefox && npm test)
(cd e2e && REAL_API_SUITE=onboarding npx playwright test --config=integration.config.cjs)
```
For booking/catalog use the corresponding pinned revision, a newly recreated disposable DB, and copy e2e/fixtures/seed-real-api.cjs into API root then execute there after migrations. Never run seed against a real DB. Stop the API and docker stop barber-e2e-db when finished. CI matrix is preferred because it automatically separates database instances.

## Evidence
CI saves Playwright reports, screenshots, traces and videos on failures. Real tests assert HTTP responses and persisted state after mutations. Track execution by SHA. Pending: full branch/line instrumentation, real unified API, missing adverse-state coverage, visual comparison and preview smoke. Do not merge until approved.
