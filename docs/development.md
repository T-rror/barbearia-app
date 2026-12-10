# Fluxo oficial: GitHub-first

Cada entrega começa com um roadmap no Notion: objetivo, critérios de aceite, tarefas e riscos. Criar branch e PR, executar CI, corrigir falhas na branch e registrar evidências no Notion. Somente integrar na main quando os checks do commit atual estiverem verdes e critérios atendidos. Validar deploy de homologação antes de produção. Não fazer push direto na main. Ambiente local é opcional.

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

Para login Google, configure `NEXT_PUBLIC_GOOGLE_CLIENT_ID` com um OAuth Client ID do tipo Web e cadastre a origem local e os domínios de Preview/produção como origens JavaScript autorizadas no Google Cloud Console. A API deve usar o mesmo ID em `GOOGLE_CLIENT_ID`. A recuperação de senha está disponível em `/esqueci-senha`; o link enviado por e-mail abre `/redefinir-senha`.
## Vercel
Use framework Next.js, npm ci e npm run build. Configure NEXT_PUBLIC_API_URL por ambiente: URL da API de homologação em Preview e URL de produção em Production. Nunca use localhost em Preview. Exija o check CI / validate antes de promover ou mesclar. Não configure secrets no repositório.
