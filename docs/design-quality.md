# Design e qualidade
Mobile-first, consistência visual e tarefas essenciais antes de decoração. Identidade preto/dourado, texto legível, ações primárias claras, formulários com nomes acessíveis, foco visível, feedback de erro e navegação por teclado.
Referências: https://www.w3.org/TR/WCAG22/ e https://playwright.dev/docs/best-practices.
CI: testes em Chromium desktop/mobile e Firefox, screenshots, relatório HTML e traces. Dados sintéticos e API mockada; testes reais integrados com PostgreSQL e API ainda são necessários. A auditoria axe inicial cobre a home e não certifica conformidade WCAG. Revisar screenshots antes de criar baselines de regressão visual. Não promover se os checks do SHA atual falharem.
