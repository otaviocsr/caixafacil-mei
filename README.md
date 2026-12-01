# CaixaFácil MEI

Aplicação web para controle financeiro simples de microempreendedores individuais (MEIs). O projeto reúne contas a pagar e a receber, lançamentos de receitas e despesas, categorias e acompanhamento do limite anual de faturamento.

> **Estado atual** — Os requisitos funcionais obrigatórios RF01 a RF11 estão implementados. O [plano de testes](TestCasePlan.md) registra a validação humana e distingue os cenários demonstrados nos prints das pendências de verificação manual.

## Funcionalidades e escopo

- Cadastro e autenticação de usuários já disponíveis.
- Cadastro e consulta de contas a pagar e a receber, com total em aberto por tipo.
- Registro, categorização, edição, exclusão e consulta de receitas e despesas já disponíveis.
- Baixa de contas com geração automática do lançamento correspondente.
- Painel financeiro com saldo mensal, próximos vencimentos e resumo do limite anual configurável por ano.
- Proteção de lançamentos vinculados a baixas contra edição ou exclusão direta.

## Stack

- [Next.js 16](https://nextjs.org/) com App Router, [React 19](https://react.dev/) e [TypeScript](https://www.typescriptlang.org/) em modo estrito.
- [Tailwind CSS 4](https://tailwindcss.com/) para estilos.
- [Prisma 7](https://www.prisma.io/) com PostgreSQL no Neon.
- [Auth.js](https://authjs.dev/) (`next-auth`) para autenticação, bcryptjs para hash de senha e [Zod](https://zod.dev/) para validação.
- [Vitest](https://vitest.dev/) para testes e ESLint para análise estática.

## Instalação e execução local

Use Node.js 24 e npm 11. Com NVM compatível com `.nvmrc`, use `nvm use`. Os exemplos usam PowerShell. Em Bash, use `npm` no lugar de `npm.cmd`.

```powershell
npm.cmd ci
npm.cmd exec -- prisma generate
npm.cmd run dev
```

Abra a mesma origem configurada em `AUTH_URL`, por padrão `http://localhost:3000`. O cadastro e o login precisam do PostgreSQL e do esquema migrado. Em uma instalação nova, crie o arquivo de configuração antes dessas operações.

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
| `AUTH_SECRET` | Segredo local usado pelo Auth.js para proteger a sessão. Gere com `openssl rand -base64 32` se tiver OpenSSL instalado. |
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
- O banco exige e-mail normalizado. Cadastro e login validam o formato, removem espaços externos e convertem para minúsculas antes de consultar ou gravar.
- Categorias padrão são compartilhadas. Categorias próprias, contas e lançamentos têm titular. O banco impede referências incompatíveis ou cruzadas. Os futuros repositórios devem filtrar leituras e alterações pelo ID da sessão.
- A categoria é obrigatória em contas e o vínculo entre conta e lançamento é único. A baixa transacional, a proteção dos lançamentos vinculados e o limite anual seguem o [ADR 001](docs/adr/001-decisoes-aprovadas-implementacao.md). Lançamentos realizados rejeitam datas futuras.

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

## Rotas de autenticação

| Rota | Comportamento |
|---|---|
| `/login` e `/cadastro` | Páginas públicas. Quem já tem sessão vai ao Início. |
| `/` e `/dashboard` | A raiz encaminha ao Início. O Início exige sessão e oferece a saída. |
| `POST /api/auth/register` | Aceita JSON com `nome`, `email`, `senha` e `confirmarSenha`. Retorna 201 na criação, 409 para e-mail em uso, 422 para validação, 400 para JSON inválido ou 403 para origem bloqueada. |
| `/api/auth/[...nextauth]` | Endpoints do Auth.js para credenciais, sessão, CSRF e saída. Operações de escrita de sessão e saída exigem sessão ativa. |

O cadastro faz login automaticamente. Se a conta for criada e a sessão não puder ser emitida, a interface encaminha para o login. A senha deve ter pelo menos oito caracteres e até 72 bytes, o limite seguro para bcrypt. O hash nunca é incluído em respostas.

Os POSTs de autenticação exigem `Origin` igual à origem de `AUTH_URL`. Em produção, configure `AUTH_URL` com HTTPS para cookies `Secure`. O JWT é mantido em cookie `HttpOnly` e `SameSite=Lax`. O login limita, por processo, cinco tentativas por e-mail e 30 por IP a cada janela de 15 minutos. A contagem reinicia com o processo e não é compartilhada entre instâncias. Na Vercel, com `VERCEL=1`, a aplicação usa o cabeçalho gerenciado `X-Vercel-Forwarded-For`. Em hospedagem própria, habilite `AUTH_TRUST_PROXY=true` somente se o proxy substituir `X-Forwarded-For` e impedir acesso direto ao servidor. Sem IP confiável, aplica-se um contador compartilhado.

Páginas internas verificam a sessão no servidor. Futuras APIs protegidas devem usar `getAuthenticatedUserId()` de `src/lib/session.ts`, responder com 401 na ausência de sessão e filtrar o acesso pelo ID retornado.

## Lançamentos financeiros

Entre e abra **Lançamentos**, ou use os atalhos **Nova receita** e **Nova despesa** no Início. Informe o valor em reais (por exemplo, `1.234,56`), a data do movimento e uma categoria padrão do mesmo tipo. A descrição é opcional. O formulário começa com a data atual em `America/Sao_Paulo` e o servidor rejeita datas futuras.

A lista começa no mês atual. É possível filtrar por mês, tipo e categoria, com 20 itens por página e totais calculados para todo o filtro. A edição e a exclusão direta são bloqueadas para lançamentos vinculados a contas. A exclusão de um lançamento avulso exige confirmação na interface.

| Rota | Uso |
|---|---|
| `GET /api/categorias?tipo=RECEITA` | Lista as categorias padrão. O tipo é opcional. |
| `GET /api/lancamentos?mes=AAAA-MM&tipo=RECEITA&categoriaId=ID&pagina=1` | Retorna itens, totais em centavos e paginação. Os filtros são opcionais. |
| `POST /api/lancamentos` | Cria um lançamento e retorna 201. |
| `PUT /api/lancamentos/{id}` | Atualiza um lançamento avulso do titular e retorna 200. |
| `DELETE /api/lancamentos/{id}` | Exclui um lançamento avulso do titular e retorna 204. |

O JSON de criação e edição aceita `tipo`, `valorCentavos` inteiro, `data` em `AAAA-MM-DD`, `categoriaId` e `descricao` opcional. As rotas exigem sessão. Escritas exigem origem compatível com `AUTH_URL`. Registros inexistentes ou de outro titular retornam 404. Alterações diretas em lançamentos vinculados retornam 409. Dados inválidos retornam 422.

## Contas a pagar e a receber

Em **Contas**, troque entre **A pagar** e **A receber**. A lista é ordenada por vencimento e mostra o total em aberto do tipo selecionado. Em **Nova conta**, informe descrição, valor, vencimento e categoria compatível. Vencimentos passados e futuros são aceitos. A conta começa aberta sem gerar lançamento.

Ao confirmar **Dar baixa**, uma conta a pagar gera uma despesa e uma conta a receber gera uma receita. A data usada é o dia atual em `America/Sao_Paulo`. O lançamento preserva categoria, valor, descrição e titular, aparece em **Lançamentos** e passa a compor os totais do período. A interface revalida as listas de Contas e Lançamentos. As contas abertas ficam fora dos totais realizados.

| Rota | Uso |
|---|---|
| `GET /api/contas?tipo=A_PAGAR&status=ABERTA` | Retorna `itens` e `totalEmAberto` em centavos. Tipo e status são opcionais. O total em aberto sempre representa as contas abertas do tipo consultado. |
| `POST /api/contas` | Cadastra conta com `tipo`, `descricao`, `valorCentavos` inteiro, `vencimento` em `AAAA-MM-DD` e `categoriaId`. Retorna 201. |
| `POST /api/contas/{id}/baixa` | Retorna a conta e o lançamento. Uma nova baixa retorna 201. A repetição retorna 200 com o mesmo lançamento e a data original. |

As rotas reaproveitam a sessão, a validação de origem, o isolamento de cache e o 404 para recursos de outro titular. A baixa usa uma única transação PostgreSQL em `READ COMMITTED`. A atualização condicionada por ID, titular e estado `ABERTA` bloqueia a linha. Uma requisição concorrente aguarda e, após a confirmação da primeira, recupera o lançamento existente. A restrição única de `Lancamento.contaId` protege a cardinalidade no banco. Se a gravação do lançamento falhar, o estado da conta é revertido pela mesma transação.

## Dashboard e Meu MEI

O **Início** abre no mês atual em `America/Sao_Paulo`. O saldo do mês é a soma das receitas realizadas menos as despesas realizadas. As três contas abertas com vencimento mais antigo compõem um resumo separado. O cartão anual do Início usa o ano corrente, mesmo quando se consulta outro mês.

Em **Meu MEI**, informe o ano de referência. O faturamento é a soma das receitas registradas no ano-calendário. Despesas e contas abertas ficam fora do cálculo. Lançamentos gerados por baixas entram uma vez. A classificação é normal abaixo de 80%, atenção de 80% até abaixo de 100% e crítica a partir de 100%. O valor restante tem piso zero, e o percentual continua acima de 100% quando houver excesso. Apenas a barra é limitada a 100%.

O dashboard e Meu MEI exibem o percentual com duas casas decimais. A interface usa `< 80,00%`, `< 100,00%` ou `> 100,00%` se o arredondamento coincidir com um marco vizinho. Os alertas continuam baseados nos centavos exatos.

| Rota protegida | Uso |
|---|---|
| `GET /api/dashboard?mes=AAAA-MM` | Retorna o resumo mensal, as próximas contas abertas e o resumo MEI do ano atual. |
| `GET /api/mei/limite?ano=AAAA` | Retorna o faturamento do ano, limite, restante, percentual e situação. Ano sem limite retorna os indicadores de comparação como nulos, com situação `SEM_CONFIGURACAO`. |

### Atualização dos limites

O parâmetro documentado de 2026 é **R$ 81.000,00**, centralizado em `src/modules/mei/config.ts`. Para configurar um ano com valor confirmado, adicione a chave desse ano e o valor em centavos inteiros ao objeto JSON `MEI_LIMITES_ANUAIS_CENTAVOS` no ambiente do servidor e reinicie a aplicação. O exemplo abaixo reproduz somente o valor de referência já adotado.

```dotenv
MEI_LIMITES_ANUAIS_CENTAVOS='{"2026":8100000}'
```

Anos sem configuração exibem apenas o faturamento acumulado e uma indicação de limite indisponível. O acompanhamento é gerencial. Ele não apura obrigações fiscais, não aplica proporcionalidade no ano de abertura, não distingue regimes tributários específicos e não substitui orientação contábil.

## Integração contínua

O workflow `.github/workflows/ci.yml` roda em pull requests para `develop` e `main` e em pushes nessas branches. Ele instala pelo lockfile com `npm ci`, gera o Prisma Client, executa lint, tipagem, testes unitários e, após migração e seed, as integrações e o build. Os resultados e falhas aparecem no log de cada etapa.

Dois serviços PostgreSQL 16 efêmeros usam portas distintas no loopback do runner. O modo `DB_EPHEMERAL_CI=1` é aceito apenas no contexto explícito do GitHub Actions e rejeita URLs remotas, pares inconsistentes ou endpoints compartilhados. O workflow tem permissão `contents: read` e usa credenciais descartáveis, sem segredos Neon. Localmente, as integrações continuam apontando exclusivamente para o banco Neon `testing` já configurado.

## Preparação para deployment

- Hospede o Next.js no runtime Node.js 24 com as dependências de desenvolvimento disponíveis no build. Use `npm run build`, que gera o Prisma Client antes do build. A geração e o build não aplicam migrações.
- Para produção, configure `AUTH_URL` com a origem HTTPS canônica e use um `AUTH_SECRET` exclusivo. Configure `DATABASE_URL` para a branch Neon de produção, preferencialmente com pooler e TLS. Mantenha os ambientes de preview e teste em branches próprias.
- Em uma manutenção de release aprovada, confirme no painel Neon o par direto e com pooler de produção. Em um ambiente protegido e separado, exporte `NODE_ENV=production`, `DB_RELEASE_TARGET=production`, `DATABASE_URL` e `PRODUCTION_DIRECT_URL`. O caminho de manutenção rejeita a CI e endpoints que coincidam com os pares locais presentes. O config de release lê somente o ambiente do processo.
- Após essa conferência, o caminho de manutenção versionado é `npm exec -- prisma migrate deploy --config prisma.production.config.ts` e `node prisma/seed.ts --production`, executados separadamente do build e antes de disponibilizar a aplicação. Esses comandos ficam reservados à etapa de release aprovada.
- Após o deploy, valide a saúde e a persistência com um cadastro fictício autorizado, lançamento, baixa, dashboard e logout. Verifique os limites do plano gratuito, a latência de retomada do Neon e a capacidade do pool. A limitação de login em memória não é global entre instâncias.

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
