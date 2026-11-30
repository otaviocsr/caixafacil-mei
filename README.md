# CaixaFácil MEI

Aplicação web para controle financeiro simples de microempreendedores individuais (MEIs). O projeto reúne contas a pagar e a receber, lançamentos de receitas e despesas, categorias e acompanhamento do limite anual de faturamento.

> **Estado atual** — A página inicial provisória e a camada de persistência PostgreSQL estão implementadas. A autenticação, as telas internas e as operações financeiras seguem planejadas.

## Funcionalidades planejadas

- Cadastro e autenticação de usuários.
- Cadastro de contas a pagar e a receber.
- Registro e categorização de receitas e despesas.
- Baixa de contas com geração automática do lançamento correspondente.
- Painel financeiro com saldos e resumo de lançamentos.
- Configuração do limite anual de faturamento por ano.
- Proteção de lançamentos vinculados a baixas contra edição ou exclusão direta.

## Stack

- [Next.js 16](https://nextjs.org/) com App Router, [React 19](https://react.dev/) e [TypeScript](https://www.typescriptlang.org/) em modo estrito.
- [Tailwind CSS 4](https://tailwindcss.com/) para estilos.
- [Prisma 7](https://www.prisma.io/) com PostgreSQL no Neon.
- [Auth.js](https://authjs.dev/) (`next-auth`) para a futura autenticação e [Zod](https://zod.dev/) para validação.
- [Vitest](https://vitest.dev/) para testes e ESLint para análise estática.

## Instalação e execução local

Use Node.js 24 e npm 11. Com NVM compatível com `.nvmrc`, use `nvm use`. Os exemplos usam PowerShell. Em Bash, use `npm` no lugar de `npm.cmd`.

```powershell
npm.cmd ci
npm.cmd exec -- prisma generate
npm.cmd run dev
```

Abra `http://localhost:3000`. A página provisória funciona sem conexão com o banco. Em uma instalação nova, crie o arquivo de configuração antes das operações que usam PostgreSQL.

```powershell
Copy-Item .env.example .env
```

O equivalente em Bash é `cp .env.example .env`. Se o `.env` já existir, edite-o diretamente. Mantenha o arquivo local e fora do Git.

## PostgreSQL no Neon

O projeto usa Neon na região de São Paulo, com branches separadas para `development`, `testing` e `production`. Antes de conectar, confira no painel do Neon a branch de cada URL e a correspondência entre as URLs de cada par.

| Variável | Uso local |
|---|---|
| `DATABASE_URL` | Aplicação e seed em `development`. Pode usar pooler. |
| `DIRECT_URL` | Conexão direta para migrar `development`. |
| `TEST_DATABASE_URL` | Testes de integração e seed em `testing`. Pode usar pooler. |
| `TEST_DIRECT_URL` | Conexão direta para migrar `testing`. |
| `AUTH_SECRET` | Segredo local reservado ao Auth.js. Gere com `openssl rand -base64 32` se tiver OpenSSL instalado. |
| `AUTH_URL` | URL local, `http://localhost:3000`. |
| `TZ` | Fuso de referência, `America/Sao_Paulo`. |

A checagem exige pares coerentes e endpoints Neon distintos. Os testes falham antes da conexão se o par de teste estiver ausente ou apontar para o mesmo endpoint de desenvolvimento. As credenciais de produção pertencem ao ambiente de implantação.

```powershell
npm.cmd run db:check
$env:DB_TARGET = 'development'
npm.cmd run db:migrate
npm.cmd run db:seed
$env:DB_TARGET = 'testing'
npm.cmd run db:migrate
npm.cmd run db:seed
Remove-Item Env:DB_TARGET
npm.cmd run db:check -- --migration
```

Em Bash, selecione o ambiente com `DB_TARGET=development npm run db:migrate` ou `DB_TARGET=testing npm run db:migrate`. Use o mesmo prefixo com `npm run db:seed`.

O esquema está em `prisma/schema.prisma`. As migrações versionadas em `prisma/migrations` são aplicadas com `prisma migrate deploy`, sem shadow database. O seed pode ser repetido. A opção `--migration` da checagem verifica as tabelas, as restrições e o registro da migração inicial nos dois ambientes.

### Convenções de persistência

- Dinheiro é armazenado em centavos inteiros positivos. Datas civis usam PostgreSQL `DATE` e metadados de auditoria usam `TIMESTAMPTZ`. Os serviços devem calcular dias e limites de mês e ano em `America/Sao_Paulo` e representar o dia civil no Prisma como meia-noite UTC.
- O banco exige e-mail normalizado. O futuro cadastro deve validar o formato, remover espaços externos e converter para minúsculas antes de consultar ou gravar.
- Categorias padrão são compartilhadas. Categorias próprias, contas e lançamentos têm titular. O banco impede referências incompatíveis ou cruzadas. Os futuros repositórios devem filtrar leituras e alterações pelo ID da sessão.
- A categoria é obrigatória em contas e o vínculo entre conta e lançamento é único. O [ADR 001](docs/adr/001-decisoes-aprovadas-implementacao.md) define a baixa transacional e idempotente sob concorrência, a proteção dos lançamentos gerados por baixa e o limite anual configurável por ano. Essas regras de serviço e a validação de data futura permanecem planejadas.

## Scripts e verificações

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o servidor de desenvolvimento. |
| `npm run build` | Gera o build de produção. |
| `npm start` | Serve o build já gerado. |
| `npm run lint` | Executa o ESLint. |
| `npm run typecheck` | Gera os tipos do Next.js e verifica o TypeScript. |
| `npm test` | Executa os testes unitários e de integração. |
| `npm run test:watch` | Executa os testes em modo interativo. |
| `npm run db:check` | Checa a conectividade em desenvolvimento e testes. |
| `npm run db:migrate` | Aplica as migrações no alvo local selecionado. |
| `npm run db:seed` | Insere as categorias padrão no alvo local selecionado. |

Após gerar o cliente Prisma e preparar `testing`, execute:

```powershell
npm.cmd exec -- prisma validate
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd audit
```

O Vitest descobre arquivos em `src/**/*.test.{ts,tsx}` e `tests/**/*.test.{ts,tsx}`. Os testes de integração usam exclusivamente o banco `testing`. O [plano de testes](TestCasePlan.md) registra os cenários e as evidências.

## Estrutura

```text
src/
├── app/                  # Rotas, layouts e páginas do App Router
├── components/           # Componentes compartilhados e de interface
├── lib/                  # Utilidades e integração com PostgreSQL
└── modules/              # Módulos de domínio da aplicação
prisma/
├── migrations/           # Migrações versionadas
├── schema.prisma         # Esquema Prisma
└── seed.ts               # Seed de categorias padrão
tests/
├── unit/                 # Testes unitários
├── integration/          # Testes de integração
└── e2e/                  # Diretório reservado para testes ponta a ponta
docs/
├── adr/                  # Decisões arquiteturais
└── registro-desenvolvimento-ia.md
```
