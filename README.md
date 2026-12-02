Barbearia App — Front-end

Aplicação front-end de um sistema de agendamento para barbearias, desenvolvida com foco em uso real, experiência do usuário e integração completa com API.

Este projeto faz parte de um sistema full stack, onde o front-end consome a API disponível no repositório barbearia-api.




🚀 Visão Geral

O objetivo da aplicação é permitir que clientes realizem agendamentos de serviços de forma simples e que o administrador da barbearia tenha controle total dos horários, evitando conflitos e melhorando a organização do negócio.




🛠️ Tecnologias Utilizadas

Next.js — Framework React para aplicações web

React — Construção de interfaces

Tailwind CSS — Estilização moderna e responsiva

JavaScript — Lógica da aplicação

Axios / Fetch — Comunicação com a API





✨ Funcionalidades

Interface moderna e responsiva

Tela de agendamento de serviços

Listagem de horários disponíveis

Integração com API REST

Autenticação de usuários

Área administrativa (dashboard)





🔗 Integração com o Back-end

Este projeto consome a API desenvolvida em NestJS, disponível no repositório:

👉 barbearia-api

A comunicação é feita via API REST, utilizando autenticação JWT para rotas protegidas.




⚙️ Como Rodar o Projeto Localmente

Pré-requisitos

Node.js (versão LTS recomendada)

npm ou yarn


Passos

# Clone o repositório
$ git clone https://github.com/seu-usuario/barbearia-app.git

# Acesse a pasta do projeto
$ cd barbearia-app

# Instale as dependências
$ npm install

# Configure as variáveis de ambiente
$ cp .env.example .env.local

# Inicie o servidor de desenvolvimento
$ npm run dev

A aplicação estará disponível em:

http://localhost:3000




🔐 Variáveis de Ambiente

Exemplo de configuração:

NEXT_PUBLIC_API_URL=http://localhost:3001

### Execução local sem backend

Para desenvolver sem NestJS/PostgreSQL, configure `.env.local` assim:

```env
NEXT_PUBLIC_APP_MODE=local
NEXT_PUBLIC_API_URL=http://localhost:3001
```

O modo local é o padrão e mantém as mesmas rotas da aplicação, usando dados simulados salvos no armazenamento do navegador. Ele não envia dados à API. Use `/comece` para criar um espaço profissional; depois personalize e publique o perfil, cadastre serviços e equipe, e abra o link público para reservar. Clientes podem criar conta em `/signup`, reservar e acompanhar alterações em `/meus-agendamentos`; profissionais usam `/admin`.

Os dados ficam neste navegador e nesta origem. Para reiniciar a simulação, remova a chave `barbearia-local-v1` do armazenamento local do navegador. Para optar pela API conectada, configure `NEXT_PUBLIC_APP_MODE=api` e `NEXT_PUBLIC_API_URL`.




📌 Status do Projeto

🚧 Em desenvolvimento

Próximos passos:

Ajustes finais de UI/UX

Integração completa com a API

Preparação para deploy





📚 Aprendizados

Este projeto tem sido essencial para o desenvolvimento de habilidades em:

Integração front-end e back-end

Consumo de APIs REST

Organização de aplicações Next.js

Boas práticas de código





🤝 Contribuição e Feedback

Feedbacks e sugestões são sempre bem-vindos.




👨‍💻 Autor

Mateus Fernandes
Desenvolvedor Full Stack Júnior


🔗 LinkedIn: https://www.linkedin.com/in/devmateusfernandes
🔗 GitHub: https://github.com/t-rror
