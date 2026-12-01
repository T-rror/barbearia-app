# Desenvolvimento local
Node.js 22 (nvm use), npm e API local na porta 3001.
```bash
cp .env.example .env.local
npm ci
npm test
npm run dev
# em outro terminal
npm run check
```
Acesse http://localhost:3000. Os testes iniciais cobrem contratos de validação e decodificação JWT; não substituem testes de navegador.
## Vercel
Use framework Next.js, npm ci e npm run build. Configure NEXT_PUBLIC_API_URL por ambiente: URL da API de homologação em Preview e URL de produção em Production. Nunca use localhost em Preview. Exija o check Local-first CI / validate antes de promover ou mesclar. Não configure secrets no repositório.
