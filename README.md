# CaixaFácil MEI
Aplicação web para controle financeiro simples de microempreendedores individuais (MEI). O projeto reúne cadastro de contas, lançamento de receitas e despesas, categorias e acompanhamento do limite anual de faturamento.
> **Estado atual:** estrutura inicial da aplicação pronta. Autenticação, modelos de domínio e operações financeiras ainda estão sendo implementados nas próximas etapas.
## Funcionalidades planejadas
- Cadastro e autenticação de usuários;
- Cadastro de contas a receber e a pagar;
- Registro de receitas e despesas;
- Categorização dos lançamentos;
- Baixa de contas com geração automática do lançamento correspondente;
- Painel financeiro com saldos e resumo de lançamentos;
- Configuração do limite anual de faturamento por ano;
- Proteção de lançamentos vinculados a baixas contra edição ou exclusão direta.
## Stack
- [Next.js 16](https://nextjs.org/) com App Router;
- [React 19](https://react.dev/);
- [TypeScript](https://www.typescriptlang.org/) estrito;
- [Tailwind CSS 4](https://tailwindcss.com/) para estilos;
- [Prisma 7](https://www.prisma.io/) com PostgreSQL;
- [NextAuth.js](https://authjs.dev/) para autenticação;
- [Zod](https://zod.dev/) para validação;
- [Vitest](https://vitest.dev/) para testes;
- ESLint para análise estática.
## Pré-requisitos
- Node.js 24;
- npm 11;
- PostgreSQL.
O arquivo `.nvmrc` fixa a versão principal recomendada do Node.js:
```bash
nvm use
```
## Instalação
1. Instale as dependências:
```bash
npm install
```
2. Crie o arquivo de ambiente local:
```bash
cp .env.example .env
```
3. Configure as variáveis em `.env`:
```dotenv
DATABASE_URL=
AUTH_SECRET=
AUTH_URL=http://localhost:3000
TZ=America/Sao_Paulo
```
`DATABASE_URL` deve apontar para o banco PostgreSQL exclusivo do ambiente de desenvolvimento. `AUTH_SECRET` deve ser um valor secreto usado pelo NextAuth. Desenvolvimento, testes e produção devem usar bancos separados.
Para gerar um segredo local:
```bash
openssl rand -base64 32
```
## Executando o projeto
```bash
npm run dev
```
A aplicação ficará disponível em `http://localhost:3000`.
## Banco de dados
O esquema Prisma está em `prisma/schema.prisma` e está configurado para PostgreSQL. As migrations serão armazenadas em `prisma/migrations`.
Você pode validar o esquema atual com:
```bash
npm exec -- prisma validate
```
Não execute a aplicação contra o banco de produção nem reutilize um banco de dados real em testes.
## Scripts
| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Cria o build de produção |
| `npm start` | Executa o build de produção |
| `npm run lint` | Executa o ESLint |
| `npm run typecheck` | Gera os tipos do Next.js e verifica o TypeScript |
| `npm test` | Executa os testes uma vez |
| `npm run test:watch` | Executa os testes em modo interativo |
## Estrutura
```text
src/
├── app/                  # Rotas, layouts e páginas do App Router
├── components/           # Componentes compartilhados e de interface
├── lib/                  # Utilidades e integrações compartilhadas
└── modules/              # Módulos de domínio da aplicação
prisma/
├── migrations/           # Migrations do banco de dados
└── schema.prisma         # Esquema Prisma
tests/
├── unit/                 # Testes unitários
├── integration/          # Testes de integração
└── e2e/                  # Testes ponta a ponta
docs/
├── adr/                  # Decisões arquiteturais
└── registro-desenvolvimento-ia.md
```
## Decisões de implementação
As decisões aprovadas estão registradas no [ADR 001](docs/adr/001-decisoes-aprovadas-implementacao.md). Entre elas:
- categoria obrigatória em contas;
- baixa cria o lançamento e atualiza a conta em uma única transação;
- baixas devem ser idempotentes mesmo com requisições simultâneas;
- lançamentos gerados por baixa não podem ser editados ou excluídos diretamente nesta versão;
- limite anual configurável por ano;
- uso de bancos separados em desenvolvimento, testes e produção.
## Testes
Os testes são descobertos em `src/**/*.test.{ts,tsx}` e `tests/**/*.test.{ts,tsx}`.
```bash
npm test
npm run typecheck
npm run lint
npm run build
```
Os testes de integração devem usar um banco PostgreSQL exclusivo do ambiente de testes.
