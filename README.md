# CaixaFácil MEI

Aplicação web para controle financeiro simples de microempreendedores individuais (MEIs). O projeto reúne contas a pagar e a receber, lançamentos de receitas e despesas, categorias e acompanhamento do limite anual de faturamento.

> **Versão 1.0.0 em produção** — Os requisitos RF01 a RF11 estão implementados. O desenvolvedor relatou 25 verificações manuais aprovadas em produção. [Aplicação oficial na Vercel](https://caixafacil-mei.vercel.app/) · [Plano de testes](TestCasePlan.md)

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

Use Git, Node.js 24, npm 11 e acesso às branches PostgreSQL de desenvolvimento e testes. Clone o [repositório](https://github.com/otaviocsr/caixafacil-mei) e execute os comandos na raiz. Com NVM compatível com `.nvmrc`, use `nvm use`. Os exemplos usam PowerShell. Em Bash, use `npm` no lugar de `npm.cmd`.

```powershell
npm.cmd ci
npm.cmd exec -- prisma generate
```

Em uma instalação nova, crie o arquivo de configuração.

```powershell
Copy-Item .env.example .env
```

O equivalente em Bash é `cp .env.example .env`. Se o `.env` já existir, edite-o diretamente. Mantenha o arquivo local e fora do Git. Preencha as variáveis e prepare os bancos conforme a seção seguinte. Então execute `npm.cmd run dev` e abra a origem configurada em `AUTH_URL`, normalmente `http://localhost:3000`.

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

A [execução remota nº 1 do PR #8](https://github.com/otaviocsr/caixafacil-mei/actions/runs/46742317938) concluiu com sucesso. A evidência visual relatada pelo desenvolvedor registra 1 min 16 s, 84 casos unitários em oito arquivos e 34 de integração em cinco arquivos, com 118 aprovados e zero reprovados. Esses resultados são da CI, em bancos descartáveis.

A [execução nº 2](https://github.com/otaviocsr/caixafacil-mei/actions/runs/46770310997), disparada pelo push do merge do PR #8 em `develop` (`e534756`), também concluiu com sucesso. O GitHub confirmou migração e seed efêmeros, testes unitários e de integração e build nessa execução.

## Deployment e manutenção

### Histórico de passagem para `main`

Em 02/12/2026, o PR #8 já estava integrado e `origin/develop` estava em `e534756`, com a mesma árvore de código de `6898fc6` validada no PR. `origin/main` estava em `27d072e`, ancestral de `develop`, com zero commits exclusivos e 14 commits atrás. A base candidata do MVP é `e534756`. Após revisão humana, abra um PR com base `main` e comparação `develop`, confira a CI desse PR e use um commit de merge para manter o histórico dos integrantes. Registre o SHA efetivamente aprovado em `main` para publicação. Se o projeto já estiver conectado à Vercel, trate o merge em `main` como gatilho de publicação e aguarde a autorização e a prontidão do banco.

Otávio integrou o [PR #10](https://github.com/otaviocsr/caixafacil-mei/pull/10) à `main` no commit `12ca413` e publicou a versão 1.0.0. A [CI nº 6 pós-merge](https://github.com/otaviocsr/caixafacil-mei/actions/runs/47015966987) passou com 118 testes automatizados, sendo 84 unitários e 34 de integração.

### Configuração da Vercel

O GitHub identifica `otaviocsr/caixafacil-mei` como repositório público e pessoal. Otávio deve importar o repositório usando sua conta GitHub vinculada à conta Vercel e operar o projeto Hobby para a demonstração acadêmica não comercial. O acesso de Nobelino como colaborador no GitHub permite colaborar no código, mas não concede a permissão de importar um repositório pessoal na Vercel. Se o repositório ficar privado, o plano Hobby não oferece colaboração privada e impõe a verificação do autor do commit. Preserve o repositório, seus autores e a visibilidade atual. [Integração GitHub na Vercel](https://vercel.com/docs/git/vercel-for-github) · [Regras de colaboração](https://vercel.com/docs/deployments/troubleshoot-project-collaboration) · [Plano Hobby](https://vercel.com/docs/plans/hobby)

| Configuração | Valor planejado |
|---|---|
| Preset e raiz | `Next.js`, raiz do repositório (`.`) |
| Runtime | Node.js 24.x, conforme `.nvmrc` e `package.json` |
| Instalação | `npm ci --include=dev`, com lockfile e Prisma CLI disponível no build |
| Build | `npm run build`, que executa `prebuild` com `prisma generate` |
| Saída e branch | Saída padrão do Next.js, produção em `main` |
| Execução | Funções Node.js para App Router, rotas HTTP e Auth.js |

O build gera o cliente e não abre conexão nem roda migrations. Após as autorizações para manutenção e publicação, configure as variáveis com escopo **Production** e use a origem HTTPS que será compartilhada com o professor. Evite iniciar a importação se o botão **Deploy** já disparar a publicação. Previews devem ficar desabilitados para a entrega ou usar um ambiente próprio, sem segredos de produção. [Configuração de build](https://vercel.com/docs/builds/configure-a-build) · [Runtime Node.js](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) · [Escopo de variáveis](https://vercel.com/docs/environment-variables)

### Variáveis de ambiente e origem dos valores

| Variável | Obrigatoriedade e ambiente | Finalidade e obtenção segura |
|---|---|---|
| `DATABASE_URL` | Obrigatória na Vercel **Production** e no terminal de release. No desenvolvimento, use o valor próprio de `development`. | No Neon **Connect**, selecione `production` e habilite pooling. Use a conexão PostgreSQL com TLS. Insira no painel de segredos e, para o seed, no processo da manutenção. |
| `AUTH_SECRET` | Obrigatória na Vercel **Production**. | Gere 32 bytes aleatórios em um gerenciador de segredos e salve um valor exclusivo da produção. |
| `AUTH_URL` | Obrigatória na Vercel **Production**. | Origem pública canônica HTTPS, sem caminho e sem barra final. A origem das escritas precisa corresponder a ela. |
| `TZ` | Opcional, recomendada na Vercel **Production**. | Use `America/Sao_Paulo`. Os cálculos civis também fixam esse fuso em código. |
| `MEI_LIMITES_ANUAIS_CENTAVOS` | Opcional na Vercel **Production**. | JSON de limites confirmados em centavos por ano. Deixe ausente para usar o parâmetro documentado de 2026. |
| `VERCEL` | Gerenciada pela plataforma, sem configuração manual. | O valor `1` permite usar o cabeçalho gerenciado de IP. |
| `AUTH_TRUST_PROXY` | Deixe ausente na Vercel. Opcional em hospedagem própria. | Só habilite atrás de um proxy que substitua o cabeçalho e bloqueie acesso direto. |
| `PRODUCTION_DIRECT_URL` | Obrigatória exclusivamente no terminal de release. | No mesmo painel **Connect** e na mesma branch, desabilite pooling para obter a URL direta com TLS. |
| `DB_RELEASE_TARGET` | Obrigatória exclusivamente no terminal de release. | Defina `production` antes de chamar o config dedicado. |
| `NODE_ENV` | Gerenciada na Vercel. Defina `production` explicitamente no terminal de release. | Seleciona execução de produção e compõe a guarda de manutenção. |
| `DIRECT_URL`, `TEST_DATABASE_URL`, `TEST_DIRECT_URL` | Desenvolvimento e testes locais ou serviços descartáveis da CI. | Pares de cada ambiente. Mantenha ausentes do terminal de release limpo e da Vercel **Production**. |
| `DB_TARGET` | Seletor opcional de scripts locais e de CI. | Mantenha-o ausente no release. |
| `DB_EPHEMERAL_CI`, `CI`, `GITHUB_ACTIONS` | Contexto do workflow. | Valores definidos pelo workflow ou runner. Mantenha-os ausentes no processo de release. |

### PostgreSQL de produção — executar somente após autorização específica

1. No Neon, abra o projeto `caixafacil-mei` e confirme a branch **production**, o banco e as credenciais autorizadas. Compare no painel o ID do endpoint das duas conexões de produção com os endpoints de `development` e `testing`. O pooler e a conexão direta devem pertencer à mesma branch e ao mesmo banco. Escolha TLS com validação do certificado e do host, usando `sslmode=verify-full` quando disponível na configuração. O nome do banco isoladamente não identifica a branch. [Conexões Neon](https://neon.com/docs/connect/connect-from-any-app)
2. Após autorização, selecione explicitamente **production** no SQL Editor e faça uma inspeção inicial somente de leitura. Confirme a seleção da branch no painel antes da consulta. Se houver histórico, execute também a primeira consulta da etapa 4 antes da migração. Se houver tabelas do aplicativo sem histórico, uma migração incompleta ou dados esperados de outro ambiente, interrompa e investigue antes de escrever.

```sql
SELECT current_database(), current_schema();
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
ORDER BY table_name;
SELECT to_regclass('public._prisma_migrations') IS NOT NULL AS tem_historico;
```

3. Na revisão aprovada para publicação, use um terminal de release limpo. Carregue `DATABASE_URL` e `PRODUCTION_DIRECT_URL` pelo gerenciador de segredos diretamente no processo, sem eco ou transcrição. Confirme que `DB_TARGET`, os pares locais e os marcadores de CI estão ausentes. Execute em ordem e pare ao primeiro erro. Mantenha a saída do CLI no terminal autorizado e registre somente o resultado sanitizado.

```powershell
npm.cmd ci --include=dev
if ($LASTEXITCODE -ne 0) { throw 'Falha ao instalar as dependências do release.' }
npm.cmd exec -- prisma generate
if ($LASTEXITCODE -ne 0) { throw 'Falha ao gerar o Prisma Client.' }
$env:NODE_ENV = 'production'
$env:DB_RELEASE_TARGET = 'production'
npm.cmd exec -- prisma migrate deploy --config prisma.production.config.ts
if ($LASTEXITCODE -ne 0) { throw 'Migração inconclusiva. Não continue com o seed.' }
node prisma/seed.ts --production
if ($LASTEXITCODE -ne 0) { throw 'Seed inconclusivo. Não publique a aplicação.' }
npm.cmd exec -- prisma migrate status --config prisma.production.config.ts
if ($LASTEXITCODE -ne 0) { throw 'Histórico de migrações inconclusivo.' }
```

O config de release obtém a URL direta do ambiente. O seed valida o par e usa o pooler. Use somente a migração versionada e o seed das categorias padrão. O build da Vercel não executa manutenção. [Prisma migrate deploy](https://www.prisma.io/docs/cli/v7/migrate/deploy)

4. No SQL Editor da mesma branch, confira o histórico, as quatro tabelas, as chaves e restrições e as categorias. O seed inicial previsto contém **três categorias de receita e sete de despesa**. Em repetição autorizada, a expectativa é zero novas categorias.

```sql
SELECT migration_name, finished_at IS NOT NULL AS concluida,
       rolled_back_at IS NOT NULL AS revertida
FROM public."_prisma_migrations";
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('Usuario', 'Categoria', 'Conta', 'Lancamento');
SELECT conname FROM pg_constraint WHERE connamespace = 'public'::regnamespace;
SELECT indexname FROM pg_indexes WHERE schemaname = 'public';
SELECT tgname FROM pg_trigger WHERE NOT tgisinternal;
SELECT tipo, count(*) AS total FROM public."Categoria"
WHERE padrao AND "usuarioId" IS NULL GROUP BY tipo ORDER BY tipo;
```

Confirme `20261130000000_initial` concluída e sem reversão, as quatro tabelas, a unicidade de e-mail e de `Lancamento.contaId`, a unicidade parcial das categorias padrão, as chaves por titular e os triggers de compatibilidade das categorias. Compare com `prisma/check-databases.ts` como referência de catálogo. Seu script `db:check` verifica somente desenvolvimento e testes e deve ficar fora do release de produção.

### Configuração de produção confirmada em 02/12/2026

O desenvolvedor executou a configuração em um `git worktree` isolado, no commit `3b08601`. Instalou as dependências, gerou o Prisma Client e aplicou a migração `20261130000000_initial` na branch `production` do Neon. O comando `prisma migrate status` retornou `Database schema is up to date!`.

O desenvolvedor conferiu cinco tabelas, incluindo `_prisma_migrations`, com um registro de migração. O seed inseriu dez categorias padrão, três de receita e sete de despesa, todas com `padrao = TRUE` e `usuarioId = NULL`. As tabelas `Usuario`, `Conta` e `Lancamento` estavam vazias. O desenvolvedor conferiu as evidências visuais com auxílio do ChatGPT e removeu as variáveis temporárias de produção do terminal.

### Segurança operacional e validação após publicação

Mantenha `AUTH_URL` na origem canônica HTTPS. As sessões usam JWT em cookies `HttpOnly`, `Secure` e `SameSite=Lax` nessa origem. A Vercel fornece o cabeçalho de IP gerenciado e as consultas são filtradas pelo titular da sessão. Use somente dados fictícios na demonstração. Verifique latência de retomada do Neon, cotas gratuitas e pooling. O limitador de login é por instância e reinicia com o processo. Para a demonstração acadêmica de baixo tráfego, essa proteção é parcial e não deve ser apresentada como um limite global. [Cabeçalhos da Vercel](https://vercel.com/docs/headers/request-headers)

### Histórico de publicação e validação funcional

O CaixaFácil MEI está publicado na Vercel. Após a revisão das variáveis de ambiente, o desenvolvedor cadastrou um usuário fictício e acessou o dashboard autenticado. A evidência visual relatada mostra saldo, receitas, despesas e faturamento inicialmente zerados. [Aplicação oficial](https://caixafacil-mei.vercel.app)

Durante a implantação, a falha de validação de origem foi resolvida após o ajuste de `AUTH_URL` e um novo deployment. A falha de criação de usuários foi superada após a revisão da configuração de conexão com o banco de produção. Uma `DATABASE_URL` incorreta foi a hipótese principal, pois a credencial correta ainda não havia sido disponibilizada ao responsável pela Vercel durante o diagnóstico. A exceção original não foi confirmada nos logs.

Após os ajustes, o desenvolvedor relatou **25 verificações manuais aprovadas em produção**, sem reprovações ou pendências no checklist. Foram cinco de autenticação, sete de lançamentos, seis de contas e baixas, cinco de dashboard e Meu MEI e duas de navegação pelo celular e isolamento entre usuários. Os 118 testes automatizados são contabilizados separadamente. Os testes de usabilidade com MEIs reais seguem sem execução confirmada. [Checklist e rastreabilidade](TestCasePlan.md)

Para manutenção, confira o commit e a CI antes de publicar uma atualização. Aplique migrações versionadas e o seed somente quando a manutenção exigir, com autorização e destino conferido. Após mudanças de configuração ou deployment, repita os cenários relevantes do checklist com dados fictícios. A suíte automatizada de integração permanece restrita a `testing` ou à CI efêmera.

O [Manual do Usuário](docs/fase-4/Manual_do_Usuario.md) reúne as instruções de acesso e utilização.

## Entregas acadêmicas

### Macro Entrega 3

- [Plano de testes e matriz de rastreabilidade](TestCasePlan.md)
- [Registro de Utilização da IA (PDF)](docs/fase-3/Registro_de_Utilização_da_IA.pdf)
- [Registro de desenvolvimento e utilização de IA](docs/registro-desenvolvimento-ia.md)

O PDF do Registro de Utilização da IA preserva o histórico da Macro Entrega 3. Os resultados finais, incluindo as verificações em produção, estão no Plano de Testes e no Relatório de Utilização de IA da Macro Entrega 4.

### Macro Entrega 4

- [Aplicação publicada](https://caixafacil-mei.vercel.app/)
- [Manual do Usuário (PDF)](docs/fase-4/Manual_do_Usuário.pdf)
- [Relatório de Utilização de IA (PDF)](docs/fase-4/Relatório_de_Utilização_de_IA.pdf)
- [Apresentação final (PowerPoint)](docs/fase-4/Apresentacao_Final_CaixaFacil_MEI.pptx)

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
