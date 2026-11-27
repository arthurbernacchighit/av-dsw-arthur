# Organizador de Tarefas e Estudos

Aplicação web full stack para estudantes organizarem tarefas escolares por **disciplina, prazo, prioridade e situação**.

**Aluno:** Arthur Bernacchi dos Santos — DSW, 4º bimestre (AV1 + AV2)

**Aplicação publicada:** _preencher após o deploy_ — Frontend: `https://SEU-APP.vercel.app` · API: `https://SEU-BACKEND.onrender.com`

## Problema, público-alvo e solução

- **Problema:** estudantes acumulam trabalhos, listas e provas de várias disciplinas, perdem prazos e começam muitas coisas ao mesmo tempo sem terminar nenhuma.
- **Público-alvo:** alunos do ensino médio/técnico.
- **Solução:** cada aluno cadastra suas tarefas, acompanha prazos (com aviso de atraso) e a aplicação **limita a 3 tarefas em andamento ao mesmo tempo**, incentivando o foco.

## Funcionalidades

- Cadastro e login de usuários (senha com hash bcrypt, autenticação JWT) e logout.
- CRUD completo de tarefas (criar, listar com filtros/busca, ver, editar, excluir).
- Ações rápidas: Iniciar, Pausar, Concluir e Reabrir tarefas.
- Checklist (subtarefas) em cada tarefa, com barra de progresso.
- Painel com estatísticas: atrasadas, vencendo em 7 dias, % concluído e progresso por disciplina.
- Visualização em **quadro (Kanban)** ou **lista**, com busca, filtros e ordenação.
- Prazos relativos ("Vence hoje", "Atrasada há 2 dias").
- Página "Meu perfil" (alterar nome e senha) e gestão de usuários pelo admin (promover/rebaixar/excluir).
- Perfis de acesso: **USER** (estudante) e **ADMIN**.
- Mensagens de sucesso/erro, estados de carregamento e lista vazia, interface responsiva.

### Regras de negócio (verificadas no backend)

1. **Limite de foco:** cada usuário pode ter no máximo **3 tarefas EM_ANDAMENTO** simultaneamente → `422`.
2. **Checklist completo para concluir:** uma tarefa só pode ser concluída quando todos os itens do seu checklist estiverem marcados → `422`.
3. **Tarefa concluída é somente leitura** (dados e checklist): é preciso reabri-la antes → `422`.
4. **Prazo não pode estar no passado** ao criar a tarefa ou ao alterar o prazo → `422`.
5. **Sempre existe um admin:** o admin não altera/exclui a própria conta e o último admin não pode ser rebaixado → `422`.

### Segurança extra

- `helmet` (cabeçalhos HTTP de segurança) e limite de 10 tentativas de login a cada 15 min por IP (`429`).
- Senhas com no mínimo 6 caracteres contendo letras e números.

### Controle de acesso

| Ação | USER (estudante) | ADMIN |
|---|---|---|
| Listar / ver tarefas | só as próprias | todas |
| Criar tarefa | sim (para si) | sim (para si) |
| Editar / excluir tarefa | só as próprias (`403` nas demais) | todas |
| Listar usuários (`GET /api/usuarios`) | não (`403`) | sim |

O cadastro público sempre cria usuários `USER`. O administrador é criado pelo *seed* a partir das variáveis `ADMIN_EMAIL`/`ADMIN_PASSWORD`.

## Tecnologias e versões

| Camada | Tecnologia |
|---|---|
| Backend | Node.js 24, Express 5.3 (arquitetura MVC) |
| ORM | **Prisma ORM 7.10.0** (`prisma` e `@prisma/client` fixados em `7.10.0`) + `@prisma/adapter-pg` 7.10.0 |
| Banco | PostgreSQL |
| Autenticação | JWT (`jsonwebtoken` 9) + hash de senha (`bcryptjs` 3) |
| Frontend | React 19, React Router 7, Vite 8 |
| Estilo | **Tailwind CSS 4.3.0** + `@tailwindcss/vite` 4.3.0 (integração oficial na mesma versão) |
| Deploy | Render (API + PostgreSQL) e Vercel (frontend) |

## Estrutura do projeto

```
backend/
  prisma/
    schema.prisma          # modelagem do banco (Usuario 1:N Tarefa)
    migrations/            # migrations geradas pelo Prisma
    seed.js                # cria o usuário ADMIN
  prisma.config.js         # configuração do Prisma 7 (URL do banco via .env)
  postman_collection.json  # requisições prontas para a demonstração
  src/
    server.js              # sobe o servidor
    app.js                 # configura Express, CORS, rotas e tratamento de erros
    config/env.js          # leitura e validação das variáveis de ambiente
    lib/prisma.js          # instância do PrismaClient com driver adapter pg
    routes/                # (Rotas) URLs -> controllers
    controllers/           # (Controller) recebe req, chama validação e serviço, responde JSON
    validators/            # validação de campos obrigatórios e formatos (400)
    services/              # regras de negócio e autorização (401/403/404/422)
    repositories/          # (Model) acesso aos dados com Prisma
    middlewares/           # autenticar (JWT), autorizar (perfil), tratamento de erros
    utils/AppError.js      # erro com código HTTP
frontend/
  src/
    api/                   # client.js (fetch + JWT + erros) e funções por endpoint
    context/               # AuthContext (sessão) e ToastContext (mensagens)
    components/            # Layout, RotaProtegida, Modal, TarefaForm, TarefaCard...
    pages/                 # Login, Cadastro, Tarefas, Usuarios, NaoEncontrada
render.yaml                # blueprint do Render (API + banco)
```

**Fluxo de uma requisição:** `rota → middleware autenticar → controller → validator → service (regras/autorização) → repository (Prisma) → banco`. Qualquer erro lançado vira JSON `{ "erro": "...", "detalhes": {...} }` no `error.middleware.js`.

## Modelagem do banco

```
usuarios (id, nome, email UNIQUE, senha_hash, role[USER|ADMIN], criado_em)
   1
   │
   N
tarefas (id, titulo, descricao?, disciplina, prazo, prioridade[BAIXA|MEDIA|ALTA],
         situacao[PENDENTE|EM_ANDAMENTO|CONCLUIDA], criado_em, atualizado_em,
         usuario_id FK → usuarios.id ON DELETE CASCADE)
```

## Como executar localmente

Pré-requisitos: **Node.js 22.18+ (recomendado 24)** e um PostgreSQL.

> O Prisma 7 gera o cliente em TypeScript; o Node 22.18+ executa esses arquivos diretamente (type stripping), sem etapa de compilação.

### 1. Banco de dados

Use qualquer PostgreSQL (local, Docker, Neon, Render). Opções:

- **Sem instalar nada:** `cd backend && npx prisma dev` — inicia um Postgres local do próprio Prisma e mostra a URL `postgres://...` (use a URL "TCP").
- **Docker:** `docker run -d --name tarefas-db -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:17`
  → `DATABASE_URL="postgresql://postgres:postgres@localhost:5432/postgres?schema=public"`

### 2. Backend

```bash
cd backend
npm install                  # instala e já roda "prisma generate"
cp .env.example .env         # preencha DATABASE_URL, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npx prisma migrate deploy    # cria as tabelas (em desenvolvimento: npx prisma migrate dev)
npm run seed                 # cria o usuário administrador
npm run dev                  # API em http://localhost:3000
```

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env         # VITE_API_URL=http://localhost:3000
npm run dev                  # http://localhost:5173
```

## Variáveis de ambiente

**backend/.env** (modelo em `backend/.env.example`)

| Variável | Descrição |
|---|---|
| `DATABASE_URL` | URL de conexão do PostgreSQL |
| `JWT_SECRET` | segredo para assinar os tokens (longo e aleatório) |
| `JWT_EXPIRES_IN` | validade do token (ex.: `2h`) |
| `PORT` | porta da API (padrão 3000) |
| `CORS_ORIGIN` | origens permitidas, separadas por vírgula (URL do frontend) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | usados só pelo `npm run seed` |

**frontend/.env** (modelo em `frontend/.env.example`)

| Variável | Descrição |
|---|---|
| `VITE_API_URL` | URL pública do backend. Não contém segredos (vai para o navegador). |

Os arquivos `.env` estão no `.gitignore` — nenhuma credencial é versionada.

## Rotas da API

Base: `/api`. Rotas com 🔒 exigem `Authorization: Bearer <token>`.

| Método | Rota | Descrição | Respostas |
|---|---|---|---|
| GET | `/health` | status da API | 200 |
| POST | `/auth/cadastro` | cria usuário `{nome, email, senha}` e retorna `{usuario, token}` | 201, 400, 409 |
| POST | `/auth/login` | `{email, senha}` → `{usuario, token}` | 200, 400, 401 |
| GET | `/auth/me` 🔒 | dados do usuário logado | 200, 401 |
| PUT | `/auth/me` 🔒 | altera nome e/ou senha `{nome?, senhaAtual?, novaSenha?}` | 200, 400, 401, 422 |
| GET | `/tarefas` 🔒 | lista (filtros: `?situacao=&prioridade=&busca=&ordenar=prazo\|prioridade\|recentes`) | 200, 400, 401 |
| GET | `/tarefas/resumo` 🔒 | estatísticas: por situação, atrasadas, próximos 7 dias, % concluído, por disciplina | 200, 401 |
| POST | `/tarefas/:id/itens` 🔒 | adiciona item ao checklist `{texto}` | 201, 400, 403, 404, 422 |
| PATCH | `/tarefas/:id/itens/:itemId` 🔒 | marca/edita item `{concluido?, texto?}` | 200, 400, 403, 404, 422 |
| DELETE | `/tarefas/:id/itens/:itemId` 🔒 | remove item | 204, 403, 404, 422 |
| PATCH | `/usuarios/:id/role` 🔒 ADMIN | altera perfil `{role: USER\|ADMIN}` | 200, 400, 403, 404, 422 |
| DELETE | `/usuarios/:id` 🔒 ADMIN | exclui usuário (e suas tarefas) | 204, 403, 404, 422 |
| GET | `/tarefas/:id` 🔒 | detalhe | 200, 401, 403, 404 |
| POST | `/tarefas` 🔒 | cria `{titulo, disciplina, prazo, descricao?, prioridade?, situacao?, itens?: string[]}` | 201, 400, 401, 422 |
| PUT | `/tarefas/:id` 🔒 | atualiza (parcial: só os campos enviados) | 200, 400, 401, 403, 404, 422 |
| DELETE | `/tarefas/:id` 🔒 | exclui | 204, 401, 403, 404 |
| GET | `/usuarios` 🔒 ADMIN | lista usuários | 200, 401, 403 |

Códigos usados: `400` dados inválidos · `401` sem token / token inválido / expirado / login incorreto · `403` sem permissão · `404` não encontrado · `409` e-mail duplicado · `422` regra de negócio · `500` erro interno.

**Postman:** importe `backend/postman_collection.json`. As requisições de login/cadastro salvam o token automaticamente na variável `{{token}}`.

## Roteiro de demonstração

**AV1 (Postman):** Cadastro → Login (token salvo) → Criar 3 tarefas `EM_ANDAMENTO` → a 4ª retorna **422** (regra) → "Sem token" retorna **401** → cadastrar outro usuário e tentar editar a tarefa do primeiro → **403** → login de usuário comum em `/usuarios` → **403** → Login ADMIN em `/usuarios` → **200**.

**AV2 (site publicado):** cadastro, login, criar/editar/concluir/reabrir/excluir tarefa, tentar iniciar a 4ª tarefa (mensagem de limite), editar tarefa concluída (mensagem de bloqueio), acessar `/usuarios` como estudante (acesso negado) e como admin, logout; apagar o token no DevTools (Application → Local Storage) e realizar uma ação para ver o tratamento de sessão inválida; desligar a internet para ver a falha de comunicação.

## Deploy

### Backend + banco no Render

1. Suba o repositório no GitHub.
2. No Render: **New → Blueprint** e selecione o repositório (usa o `render.yaml`): cria o PostgreSQL `tarefas-db` e o serviço `tarefas-api`.
3. Preencha no painel: `CORS_ORIGIN` (URL da Vercel), `ADMIN_EMAIL`, `ADMIN_PASSWORD`. O `JWT_SECRET` é gerado automaticamente.
4. O build roda `npm ci && npm run build` (= `prisma generate` + `prisma migrate deploy`).
5. Para criar o admin: no serviço, aba **Shell**, rode `npm run seed`.

Sem Blueprint: crie um PostgreSQL e um Web Service com *Root Directory* `backend`, build `npm ci && npm run build`, start `npm start`, e as variáveis acima.

### Frontend na Vercel

1. **Add New → Project**, importe o repositório e defina **Root Directory = `frontend`** (preset Vite).
2. Variável de ambiente: `VITE_API_URL = https://SEU-BACKEND.onrender.com`.
3. Deploy. O `vercel.json` redireciona as rotas do React Router para o `index.html`.
4. Volte ao Render e ajuste `CORS_ORIGIN` com a URL final da Vercel.

> No plano gratuito do Render a API "dorme" após inatividade; a primeira requisição pode levar ~1 min. Abra a URL da API antes da apresentação.

## Fontes dos componentes

Componentes escritos para o projeto com estrutura e classes adaptadas de bibliotecas gratuitas de componentes Tailwind, ajustadas para Tailwind 4.3, React e os dados reais da API:

| Componente no projeto | Fonte | Licença |
|---|---|---|
| `Layout.jsx` (header responsivo) | HyperUI – Headers – https://www.hyperui.dev/components/marketing/headers | MIT |
| `AuthCard.jsx`, `Login.jsx`, `Cadastro.jsx` | HyperUI – Forms/Login – https://www.hyperui.dev/components/marketing/forms | MIT |
| `Campo.jsx` (inputs) | HyperUI – Inputs – https://www.hyperui.dev/components/application/inputs | MIT |
| `Badges.jsx` | HyperUI – Badges – https://www.hyperui.dev/components/application/badges | MIT |
| `TarefaCard.jsx` | HyperUI – Cards – https://www.hyperui.dev/components/marketing/cards | MIT |
| `PainelResumo.jsx` (estatísticas) | HyperUI – Stats – https://www.hyperui.dev/components/marketing/stats | MIT |
| `Usuarios.jsx` (tabela) | HyperUI – Tables – https://www.hyperui.dev/components/application/tables | MIT |
| `ToastContext.jsx` (toasts) | HyperUI – Alerts – https://www.hyperui.dev/components/application/alerts | MIT |
| `Modal.jsx` | Flowbite – Modal – https://flowbite.com/docs/components/modal/ | MIT |
