# Registro de desenvolvimento e uso de IA

## Tarefa 01 — Estruturação inicial

**Ferramenta** — Codex, assistente de desenvolvimento.

**Instruções relevantes do responsável**

- Inicializar o Next.js na raiz a partir de `develop`, preservando o README e a documentação local.
- Configurar PostgreSQL desde o desenvolvimento. Manter bancos distintos para desenvolvimento, testes e produção.
- Registrar as decisões sobre categoria, baixa idempotente sob concorrência, proteção de lançamentos vinculados e limite configurável por ano.
- Preparar a base sem implementar autenticação ou operações financeiras. Executar lint, tipagem e build e relatar o estado real dos testes.

**Atividades realizadas**

- Inspeção da branch, do estado do Git e das versões de Node.js, npm e Git. Criação local de `feature/project-setup` a partir de `develop`.
- Criação da base Next.js com App Router, TypeScript estrito, Tailwind e página provisória. Instalação e fixação das versões no lockfile.
- Configuração inicial de Prisma para PostgreSQL, variáveis de exemplo, ESLint, Vitest e diretórios de módulos, componentes e testes.
- Registro das decisões humanas no [ADR 001](adr/001-decisoes-aprovadas-implementacao.md). A implementação dessas decisões de domínio pertence às etapas seguintes.
- Validação da exclusão dos dez PDFs locais pelo Git e conferência do README em relação a `develop`.

**Dificuldades e decisões técnicas**

- O registro do npm retornou erro de acesso no sandbox. A instalação usou a permissão de rede concedida para baixar os pacotes.
- A tentativa com ESLint 10 gerou incompatibilidade de dependências pares com os plugins de importação, React e acessibilidade da configuração Next.js. Foi selecionado ESLint 9.39.5 para manter a configuração oficial completa. O npm indica que essa linha está fora de suporte.
- A auditoria inicial reportou uma dependência transitiva vulnerável do CLI do Prisma. O override de `effect` foi limitado a `@prisma/config`.
- O lint apontou um export anônimo no PostCSS e o Vitest apontou a interpretação da configuração como CommonJS. A configuração do PostCSS recebeu nome e a do Vitest passou a usar a extensão `.mts`.
- O npm sinalizou scripts de instalação do Prisma ainda sem regra explícita de autorização. A validação do esquema funcionou. Geração do cliente e migrações ficam pendentes de verificação quando houver modelos.

**Verificações finais**

- `npm run lint` e `npm run typecheck` concluíram com código zero. `npm run build` gerou a rota estática `/`.
- `npm test` retornou código 1 porque o Vitest encontrou zero arquivos de teste.
- `npm exec -- prisma validate` aceitou o esquema PostgreSQL. Nenhum banco foi acessado.
- `npm ls` confirmou a instalação. O npm resolveu `effect` em 3.22.5 e a auditoria final retornou zero vulnerabilidades conhecidas.

**Revisão humana** — As decisões de domínio e entrega foram aprovadas pelo responsável. A revisão da estrutura implementada está pendente.

## Tarefa 02 — Modelagem e persistência PostgreSQL

**Ferramenta** — Codex, assistente de desenvolvimento.

**Prompt recebido, em síntese** — Modelar as quatro entidades da Fase 2, configurar Prisma e Neon, revisar e aplicar a migração inicial em development e testing, gerar o cliente, executar o seed idempotente e validar com Vitest. Registrar evidências sem credenciais. Interromper o acesso aos bancos se a identidade dos alvos não estiver confirmada e preservar production.

**Intervenções humanas** — O desenvolvedor relatou a publicação do commit `c4838f4`, a abertura do PR #1 e a criação do projeto Neon gratuito na região de São Paulo, com branches isoladas `production`, `development` e `testing`. Preencheu manualmente `DATABASE_URL`, `DIRECT_URL`, `TEST_DATABASE_URL`, `TEST_DIRECT_URL`, `AUTH_SECRET`, `AUTH_URL` e `TZ` no `.env` local. Confirmou, pelo painel Neon, os dois pares de URLs e a separação de production. O Git confirmou que o arquivo está ignorado e fora do índice.

**Resposta técnica e atividades**

- Consultei o GitHub e confirmei a integração do PR #1. A referência remota `develop` estava ausente. Após verificar a relação de ancestralidade, avancei a `develop` local para o commit de integração `c2bd120` e criei `feature/database-setup` a partir desse commit.
- Comparei os endpoints diretos e agrupados sem mostrar seus valores. Os nomes dos bancos nas URLs, por si só, não identificavam as branches. Após a confirmação do responsável, fiz consultas de leitura nas quatro URLs e validei o banco retornado em cada conexão. Production permaneceu fora das operações.
- Modelei as quatro entidades, as chaves estrangeiras, os índices, a unicidade de e-mail e do vínculo de baixa, os tipos, os centavos e as verificações de tipo e titularidade das categorias. Usei `DATE` para datas civis e `TIMESTAMPTZ` para auditoria. As verificações que dependem do contexto autenticado ficam nos futuros serviços e repositórios.
- Gerei o SQL a partir de um schema vazio, acrescentei e revisei as restrições SQL e apliquei a migração `20261130000000_initial` com `migrate deploy`. Confirmei em cada banco o histórico concluído e a presença das quatro tabelas e das restrições consultadas. A operação dispensou shadow database.
- Gerei explicitamente o Prisma Client 7.10.1. O seed com índice parcial e `ON CONFLICT DO NOTHING` inseriu dez categorias em cada banco e zero em cada segunda execução.
- Acrescentei testes de integração e testes unitários de isolamento da configuração. Os dados fictícios de integração usam transações com rollback. Registrei cenários e critérios em `TestCasePlan.md`.

**Dificuldades e correções** — A primeira execução da suíte de integração passou 6 de 9 casos. Os outros três detectaram a violação SQLSTATE esperada, mas a asserção buscava o código diretamente nos metadados do Prisma. Ajustei-a para o formato real do adaptador. O driver também alertou sobre a futura mudança de interpretação de `sslmode=require`. O código agora explicita `verify-full` nas conexões locais validadas.

**Resultado final** — Validação do schema, geração do cliente, lint, tipagem e build passaram. A auditoria reportou zero vulnerabilidades conhecidas. Vitest aprovou 12 de 12 testes. Permaneceu um aviso de depreciação do driver `pg`, sem falha na suíte. A resposta ao responsável resume as implementações, o histórico da migração e as pendências.

## Tarefa complementar — Integração da documentação

**Ferramenta** — Codex, assistente de desenvolvimento.

**Solicitação e intervenção humana** — O desenvolvedor confirmou localmente os 12 testes da Tarefa 02, sendo nove de integração e três unitários. Registrou a persistência em `7735b0f` na branch `feature/database-setup` e informou a restauração de `develop`. Otávio atualizou o README em `27d072e` na `main`. O desenvolvedor autorizou somente o merge local de `origin/main`, sem commit automático.

**Atividades realizadas** — A árvore estava limpa antes da integração. Após atualizar as referências remotas, confirmei `origin/develop` em `c2bd120`, `feature/database-setup` em `7735b0f` e `origin/main` em `27d072e`. O histórico exclusivo de `origin/main` modificava somente o README. O merge local gerou conflito apenas nesse arquivo. A resolução preservou a visão, as funcionalidades planejadas, a stack e a estrutura acrescentadas por Otávio e incorporou o estado atual da aplicação e os comandos de instalação, configuração, migração, seed e testes da Tarefa 02.

**Validação da integração** — Lint, tipagem e build passaram. O Vitest voltou a aprovar 12 de 12 testes, com o aviso de depreciação de `pg` já registrado. A execução acessou somente o banco de testes. O merge fica pendente de commit e aprovação humana.
