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

## Tarefa 03 — Cadastro, login e proteção de sessão

**Ferramenta** — Codex, assistente de desenvolvimento.

**Prompt recebido, em síntese** — Implementar RF01 e RF02 com os protótipos P01 e P02, validação Zod de cadastro, bcryptjs, autenticação Credentials e JWT, validação de origem, limitação de login, verificação de sessão no servidor e Início provisório. Preservar a persistência e os testes anteriores, testar somente em testing e registrar instruções, resultados e limitações. Não publicar alterações nem iniciar operações financeiras.

**Intervenções humanas** — O desenvolvedor informou a validação dos 12 testes da Tarefa 02, a restauração de `develop`, o fim da integração da documentação e a abertura do PR #3. A árvore estava limpa em `493b467`. O GitHub confirmou o PR #3 aberto. Após atualizar as referências, criei `feature/authentication` a partir de `feature/database-setup`. A nova branch depende do PR #3 para integrar a base de persistência em `develop`.

**Resposta técnica e atividades**

- Implementei cadastro validado no servidor, normalização de e-mail, tratamento da chave única existente e armazenamento apenas de bcrypt. O limite de 72 bytes evita o truncamento do algoritmo.
- Liguei Auth.js Credentials à entidade Usuario e ao JWT em cookie. O login usa erro genérico para credenciais inválidas, comparação bcrypt também para conta inexistente, validação de origem e limites em memória por e-mail e IP. O cadastro emite sessão para a identidade recém-criada em contexto restrito à requisição.
- Implementei as telas inspiradas em P01 e P02, ações de formulário, saída e página interna sem dados financeiros. O auxiliar de sessão entrega o ID autenticado às futuras operações.
- Mantive o schema e o lockfile. Não apliquei migrações. O teste automatizado usou apenas `testing` com dados fictícios e rollback. A verificação HTTP desabilitou as conexões de banco.

**Dificuldades e correções** — Ajustei a tipagem dos erros de formulário para aceitar listas somente leitura e o logger para nunca registrar o conteúdo bruto de erros do Auth.js. Usei critérios HTTP compatíveis com a codificação do terminal. O primeiro teste de logout mostrou que o cookie era apagado, mas o destino era a raiz. Fixei os destinos e a origem de redirecionamento no Auth.js e confirmei o retorno ao Login.

**Resultados** — Lint, tipagem e build passaram. A auditoria do npm reportou zero vulnerabilidades conhecidas. Vitest aprovou 28 de 28 testes e as sete verificações HTTP passaram. O aviso de depreciação do driver `pg` permaneceu. O limitador é local ao processo e depende de um proxy confiável para identificar o IP.

**Validação humana no navegador** — O desenvolvedor informou a aprovação dos 12 de 12 itens do checklist manual. A validação incluiu as telas de login e cadastro, a validação dos campos, o cadastro válido, o dashboard autenticado, o logout, a proteção de rotas, a rejeição de senha incorreta, o login válido, a rejeição de e-mail duplicado e a responsividade a 320 px. O teste manual específico de bloqueio por tentativas consecutivas de login permanece pendente, fora da contagem dos itens aprovados.

### Investigação de instabilidade no Vitest

**Intervenção humana** — O desenvolvedor relatou 27 testes aprovados e a falha de AUTH-I01 após 2.053 ms, em `withUsuario`, ao abrir a transação Prisma. Solicitou diagnóstico de latência, concorrência e depreciação do driver, preservação das asserções e três execuções completas.

**Diagnóstico e correção** — O prazo de aquisição do Prisma continuava em 2 s, apesar do prazo de execução de 15 s. Os arquivos de integração podiam inicializar pools independentes ao mesmo tempo. A sondagem em `testing` mediu 1.631 ms no primeiro `SELECT 1`, 50 ms no seguinte e 102 ms para abrir uma transação depois da consulta. Não foi possível confirmar se o compute estava suspenso na falha do desenvolvedor. Separei os projetos Vitest para serializar somente os arquivos de integração, centralizei a preparação e o encerramento do cliente, defini 10 s para aquisição, mantive 15 s para execução e reservei 30 s para o caso de integração. Nenhum teste, asserção ou rollback foi removido. Nenhum retry foi acrescentado.

**Resultados** — A execução diagnóstica com rastreamento passou os 28 casos antes da correção, sem reproduzir a falha intermitente. Após a correção, três execuções consecutivas passaram com 28 de 28 e zero reprovados em cada uma. O lint interpretou o nome inicial do auxiliar como um hook de React. Renomeei o auxiliar para `setupTestingDatabase` e repeti a sequência. As três execuções finais passaram em 11,85 s, 11,60 s e 9,94 s, e lint e tipagem passaram. O aviso de depreciação persistiu. A pilha o localizou na chamada do adaptador Prisma PostgreSQL ao `pg` 8.23.1, mesmo após serializar as suítes. A advertência foi mantida visível e as versões foram preservadas. Todas as operações de diagnóstico e testes utilizaram apenas `testing`.

## Tarefa 04 — Receitas, despesas, categorias e navegação

**Ferramenta** — Codex.

**Prompt recebido, em síntese** — Implementar RF03–RF07, navegação autenticada e páginas provisórias, registro e manutenção dos lançamentos com filtros e totais, API REST protegida e testes até o prazo do MVP. Preservar as implementações anteriores, o PostgreSQL, a estabilidade da suíte e o isolamento de testing.

**Intervenções humanas** — O desenvolvedor confirmou 28 testes aprovados e build concluído após a correção de estabilidade na Tarefa 03. Informou também a integração do PR #3 e a abertura do PR #4 para revisão por Otávio. Confirmei o PR #4 aberto e criei `feature/financial-transactions` sobre `feature/authentication` em `117644e`. O commit adicional de merge do PR #3 em `origin/develop` preserva o mesmo conteúdo da base de persistência.

**Decisões e implementação** — Reutilizei Prisma e as categorias do seed. A API separa validação, serviço e repositório, usa limites de centavos do tipo `Int` e lê datas civis em `America/Sao_Paulo`. A consulta lê agregações e página no mesmo snapshot. As mutações incluem titular e vínculo vazio no próprio filtro de gravação. O SWR tem cache isolado por sessão e revalida a lista após mutações. A navegação segue os protótipos, com entradas claramente provisórias para Contas e Meu MEI.

**Dificuldades e prevenção** — O filtro por categoria deve impedir o uso de identificadores privados, e a interface precisa manter os totais independentes da paginação. O repositório usa agregação do banco com o mesmo filtro da lista, e a regra de categorias aplica o catálogo padrão. O pool de autenticação foi compartilhado com a API financeira para evitar um pool adicional. As suítes de integração permaneceram em série no banco testing, com pré-aquecimento e rollback dos dados fictícios.

**Resultados** — Lint, tipagem e build passaram. A suíte final passou com 60 aprovados e zero reprovados, incluindo os 28 casos anteriores. O aviso de depreciação do `pg` persistiu. As verificações HTTP confirmaram os redirecionamentos sem sessão, os 401 da API e a navegação com sessão sintética, com as conexões de banco desativadas. A auditoria reportou zero vulnerabilidades conhecidas. A varredura de 87 arquivos elegíveis ao Git encontrou zero correspondências com as credenciais verificadas. Nenhuma dependência ou migração foi alterada.

**Validação humana no navegador** — O desenvolvedor informou que os 15 itens do checklist manual foram aprovados, incluindo cadastro de receitas e despesas, categorias, validação de valores e datas, edição, exclusão, filtros, totalização, navegação, responsividade a 320 px e persistência. Registrou cinco lançamentos fictícios em `development`, com R$ 2.350,00 em receitas, R$ 630,00 em despesas e saldo esperado de R$ 1.720,00. O teste manual de paginação com mais de 20 registros permanece pendente, fora da contagem dos itens aprovados.

## Tarefa 05 — Contas e baixa automática

**Ferramenta** — Codex.

**Prompt recebido, em síntese** — Implementar RF08 e RF09 conforme o Modelo de Dados, P07, US07 e US08 e as decisões aprovadas. Cadastrar e listar contas, dar baixa de forma transacional e idempotente, integrar os lançamentos gerados, provar concorrência real e rollback em testing e registrar resultados. Preservar os 60 testes anteriores e as restrições de ambiente.

**Intervenções humanas** — O desenvolvedor confirmou os 15 itens manuais da Tarefa 04, a publicação de `4de73d7` e o PR #5 com revisão solicitada a Otávio. Confirmei a árvore limpa, atualizei as referências e verifiquei que o PR #5 estava aberto. Criei `feature/accounts` sobre `feature/financial-transactions`. A integração depende do PR #5.

**Decisões e atividades** — Conferi as restrições de status, categoria e vínculo existentes. Reutilizei a tabela Conta e a unicidade de `Lancamento.contaId`. A baixa usa uma atualização condicional, que adquire o bloqueio da linha, e a inserção do lançamento na mesma transação. Em `READ COMMITTED`, a concorrente aguarda e recupera o resultado confirmado se a conta já estiver baixada. A interface exige confirmação e invalida o cache de Contas e Lançamentos após a baixa. O destaque de vencidas foi mantido como opcional.

**Concorrência e limpeza** — O teste de concorrência usa dois backends PostgreSQL e verifica a espera pela linha com `pg_blocking_pids`. O teste de rollback induz uma violação real da unicidade. A maioria dos casos usa rollback de fixture. Os casos que precisam de dados confirmados removem apenas o titular fictício criado pelo próprio teste, por ID e e-mail, com cascata apenas para seus registros.

**Dificuldades e solução** — Duas chamadas concorrentes precisam distinguir a baixa criada do resultado já confirmado. A transação faz uma atualização condicionada a `ABERTA` e, se nenhuma linha for atualizada, consulta a conta e o lançamento pelo titular. O teste mantém o primeiro bloqueio até observar o segundo backend aguardando, para evitar que o cenário passe por acaso com chamadas sequenciais.

**Resultados** — Lint, tipagem e build passaram. Vitest aprovou 85 de 85 testes, incluindo os 60 anteriores, e confirmou concorrência real e rollback em testing. O aviso de depreciação de `pg` persistiu. A auditoria reportou zero vulnerabilidades conhecidas e a varredura de 97 arquivos elegíveis ao Git encontrou zero correspondências com os valores sensíveis comparados. Não houve mudança no schema, nas migrações ou nas dependências.

**Validação humana no navegador** — O desenvolvedor informou a aprovação dos 16 itens do checklist. Em `development`, cadastrou e baixou duas contas fictícias, uma conta de energia de R$ 200,00 a pagar e uma venda a prazo de R$ 700,00 a receber. Após as baixas, confirmou R$ 3.050,00 em receitas realizadas, R$ 830,00 em despesas realizadas e saldo esperado de R$ 2.220,00. Verificou sete lançamentos financeiros, total em aberto zerado, status e datas das baixas corretos e bloqueio de edição e exclusão direta dos lançamentos vinculados.

## Tarefa 06 — Dashboard financeiro e Meu MEI

**Ferramenta** — Codex.

**Prompt recebido, em síntese** — Implementar RF10 e RF11 de acordo com os protótipos P03, P08, P09 e P10, as regras RN04 a RN06 e a configuração por ano. Preservar os 85 testes, testar em testing, documentar os limites gerenciais e produzir a matriz RF01–RF11. Sem acesso à produção, deployment ou mudanças nos dados de desenvolvimento.

**Intervenções humanas** — O desenvolvedor informou a publicação do commit `7ff526e`, o PR #6 em revisão e os resultados da validação humana da Tarefa 05. Confirmei a árvore limpa, atualizei referências e verifiquei que o PR #6 estava aberto. Criei `feature/dashboard-mei` a partir de `feature/accounts`. A integração depende do PR #6. Os totais informados na Tarefa 05 são referência para a futura validação manual, sem tratá-los como execução do dashboard.

**Decisões e implementação** — Reutilizei as agregações de lançamentos e o acesso a contas, com intervalos de datas civis e filtros pelo titular. O dashboard lê os agregados e o resumo de contas no mesmo snapshot. O saldo usa somente movimentos realizados e o faturamento apenas receitas do ano. A classificação usa comparação inteira para evitar que arredondamento na tela mude o alerta. O limite de 2026 é centralizado e anos ausentes mantêm o faturamento sem referência de limite. Os resumos SWR são invalidados após lançamentos e baixas. O cadastro de contas também atualiza o resumo de vencimentos.

**Dificuldades e correções** — A primeira checagem TypeScript não distinguia o retorno com limite do retorno sem configuração, porque o tipo da situação era alargado para texto. Preservei os valores literais da situação para separar os dois casos na interface. Tipagem e build passaram na repetição.

**Resultados** — Lint, tipagem, build e a suíte final passaram. Vitest aprovou 105 de 105 casos, incluindo os 85 anteriores. O aviso de depreciação de `pg` permaneceu. Oito verificações HTTP passaram com as conexões de banco desativadas. A auditoria reportou zero vulnerabilidades conhecidas e a inspeção de 111 arquivos elegíveis ao Git não encontrou correspondências com os valores sensíveis comparados. Registrei a matriz RF01–RF11 em `TestCasePlan.md`, mantendo como pendentes as verificações manuais ainda não realizadas. Nenhum dado de desenvolvimento foi alterado, e produção não foi acessada.

**Validação humana no navegador** — O desenvolvedor informou que os 16 itens do checklist da Tarefa 06 foram marcados como concluídos. Separadamente, descreveu prints que demonstram receitas, despesas e saldo corretos no dashboard, consistência com Meu MEI, atenção em R$ 67.849,99, situação crítica em R$ 97.849,99 com restante zerado, consulta de 2025 com faturamento zerado e limite não configurado e o aviso sobre as limitações fiscais do acompanhamento gerencial. A matriz em `TestCasePlan.md` registra os dois tipos de evidência em RF10 e RF11.

**Melhoria visual pendente** — Formatar o percentual com duas casas decimais, preservando os cálculos e a classificação exata em centavos. A exibição deve evitar que o arredondamento imediatamente abaixo de 80% ou 100% sugira que o marco foi atingido.

## Tarefa 07 — Revisão de qualidade e integração contínua

**Ferramenta** — Codex.

**Prompt recebido, em síntese** — Revisar código, segurança, testes e preparo de hospedagem com escopo funcional congelado. Ajustar a exibição do percentual, preservar os 105 testes e repetir a suíte três vezes. Configurar GitHub Actions com PostgreSQL efêmero, sem Neon, e documentar os achados e evidências sem realizar deployment.

**Intervenções humanas** — O desenvolvedor informou a publicação de `a6565c9`, a integração do PR #6 e a base de 105 casos, sendo 71 unitários e 34 de integração. A validação humana da Tarefa 06 já estava documentada com 16 itens concluídos e prints relatados individualmente. Confirmei o PR #7 aberto e criei `feature/quality-ci` de `feature/dashboard-mei`. A dependência dessa base permanece até a integração do PR #7.

**Resposta técnica e revisão** — Revisei as fronteiras página–API–serviço–repositório, os fluxos JWT, validação Zod, origem das escritas e escopo do titular. Conferi consultas parametrizadas, centavos e datas civis, índices, restrições e migração, disputas de baixa e cache por sessão. Revisei também rótulos, foco, mensagens e layouts responsivos existentes. A inspeção de código e as regressões automatizadas não substituem a conferência final no navegador.

| Gravidade | Achado e efeito | Tratamento |
|---|---|---|
| Crítica | Nenhuma falha crítica foi identificada nas verificações desta revisão. | Os casos existentes de isolamento e concorrência foram preservados. |
| Alta | Confiança implícita em cabeçalhos de IP pode contornar o limite por IP numa instalação sem proxy confiável. | O cabeçalho passa a exigir a plataforma conhecida ou opt-in explícito com proxy sanitizando o valor. O contador por e-mail permanece. |
| Alta | A validação exclusiva de URLs Neon impedia CI com PostgreSQL local. Reutilizar URLs de projeto na CI quebraria o isolamento. | Adicionei modo explícito de CI, restrito ao loopback e a portas distintas, com dois serviços descartáveis e testes de rejeição. |
| Alta | Checkout limpo não traz o Prisma Client gerado. O fluxo local de migrações também não servia como controle de release. | Geração no prebuild e configuração de manutenção separada, explícita e negada na CI. Nenhum comando de manutenção remota foi executado. |
| Média | Consultas de lançamentos cacheadas e inativas podiam exibir dados antigos ao voltar ao filtro após uma mutação. | A mutação passa a limpar os dados cacheados e revalidar os consumidores ativos. |
| Média | O limitador é por processo. A fila do adaptador PostgreSQL emite depreciação e pode exigir mudança futura antes de `pg@9`. | Mantive as versões e o aviso. Deployment deve considerar o contexto de múltiplas instâncias. |
| Média | A cadeia de lint permanece em ESLint 9 fora de suporte. | A tentativa anterior de atualizar para a versão 10 encontrou incompatibilidade de plugins. Mantive a versão e documentei a atualização pendente. |
| Baixa | Muitas casas decimais ou arredondamento junto aos limiares confundiam o estado de alerta. | A apresentação compartilhada usa duas casas e texto de comparação acessível, preservando as regras em centavos. |

**Preparo e escopo** — A orientação de release separa geração, migração e seed do build. A compatibilidade com Node.js foi conferida localmente. A execução remota da CI, o provisionamento dos segredos de produção, a conferência do endpoint e a validação em hospedagem ficam para a etapa aprovada.

**Dificuldades e decisões** — A tipagem inicial do contexto de proxy usava `ProcessEnv` completo, o que tornou as fixtures unitárias inválidas. Ajustei para o contrato de variáveis que a função realmente consome. A varredura inicial interpretou um modelo de URL com marcador de variável como correspondência. A repetição comparou as credenciais reais separadamente e distinguiu o modelo descartável da CI. No rastreamento do aviso de `pg`, BD-02 isolado reproduziu a fila de consultas de relações dentro da transação. O caso original permanece e o aviso não foi ocultado. [Ocorrência no Prisma ORM](https://github.com/prisma/orm/issues/30925)

**Resultados** — Três execuções completas aprovaram 118 de 118 casos em cada rodada, em 33,14 s, 31,89 s e 31,30 s. Houve 13 novos testes unitários, com total de 84 unitários e 34 de integração. Lint, tipagem, build com geração Prisma sem credenciais, validação local do YAML, simulação do lockfile e validação do config de release com URLs fictícias passaram. A auditoria reportou zero vulnerabilidades conhecidas. A varredura final de 115 arquivos não encontrou correspondências com os cinco valores sensíveis comparados. As integrações usaram exclusivamente testing. Não executei GitHub Actions remoto, deployment ou operações em produção. As pendências de validação humana e a matriz estão em `TestCasePlan.md`.

**Validação humana relatada** — O desenvolvedor informou a aprovação dos oito itens do checklist da Tarefa 07 no navegador. Os itens cobriram formatação do percentual e valores de fronteira, paginação com mais de 20 lançamentos, bloqueio de tentativas consecutivas de login, liberação após 15 minutos, atualização dos dados após alterações e troca de filtros, integração entre baixas, lançamentos e dashboard, responsividade a 320 px e proteção das rotas autenticadas.

Atualizei a matriz RF01–RF11 em `TestCasePlan.md` preservando os resultados automatizados e as evidências das tarefas anteriores. A execução remota do GitHub Actions ainda aguardava confirmação naquele momento. Testes de usabilidade com MEIs reais seguem sem execução confirmada.

## Tarefa 08 — Preparação do deployment

**Ferramenta e solicitação** — Codex. O desenvolvedor pediu a preparação do release na Vercel com Neon, a verificação do PR #8, a revisão de permissões do plano Hobby, a documentação do ambiente e dos comandos e o plano de smoke tests. Pediu retomar a execução após fechar o VS Code e manteve a exigência de autorização específica para acesso ao banco de produção e publicação.

**Intervenção humana e evidências** — O desenvolvedor informou a aprovação dos oito itens da Tarefa 07 e a evidência visual da execução nº 1 de `ci.yml` no PR #8, com sucesso em 1 min 16 s. Relatou 84 testes unitários em oito arquivos e 34 de integração em cinco arquivos, total de 118 aprovados e zero reprovados. Consultei o GitHub e confirmei o sucesso da execução e das etapas, incluindo migração e seed dos contêineres, testes e build. Os números de duração e de testes foram registrados conforme a evidência relatada. [Execução nº 1](https://github.com/otaviocsr/caixafacil-mei/actions/runs/46742317938)

**Git e versão** — Na retomada em 02/12/2026, confirmei que o PR #8 já estava integrado, que `origin/develop` apontava para `e534756` e que sua árvore correspondia a `6898fc6`. `origin/main` apontava para `27d072e`, sem commits exclusivos e 14 commits atrás de `develop`. Orientei um PR manual de `develop` para `main` com commit de merge. A base candidata é `e534756`. O SHA publicável será o aprovado em `main`. [PR #8](https://github.com/otaviocsr/caixafacil-mei/pull/8)

**Decisões e limitações** — O repositório é público e pertence à conta pessoal de Otávio. As regras da Vercel exigem que o proprietário importe um repositório pessoal. A solução gratuita proposta é o próprio Otávio operar a Vercel Hobby no contexto acadêmico não comercial. Registrei a separação das variáveis, a necessidade de origem HTTPS canônica, o pooler para a aplicação, o endpoint direto para migração e o config de release. O limitador de login é por instância e o plano gratuito exige atenção a cotas e latência. [Importação no Vercel](https://vercel.com/docs/git/vercel-for-github) · [Plano Hobby](https://vercel.com/docs/plans/hobby)

**Estado ao concluir a preparação documental** — Naquele momento, a configuração do Neon de produção, a publicação e os smoke tests ainda aguardavam execução. A configuração manual posterior está registrada abaixo.

**Configuração manual do banco de produção em 02/12/2026** — O desenvolvedor relatou que usou um `git worktree` isolado no commit `3b08601`, instalou as dependências, gerou o Prisma Client e aplicou `20261130000000_initial` na branch `production` do Neon. O comando `prisma migrate status` retornou `Database schema is up to date!`. Foram confirmadas cinco tabelas, um registro em `_prisma_migrations` e dez categorias padrão, três de receita e sete de despesa, todas com `padrao = TRUE` e `usuarioId = NULL`. As tabelas `Usuario`, `Conta` e `Lancamento` estavam vazias. O desenvolvedor conferiu as evidências visuais com auxílio do ChatGPT e removeu as variáveis temporárias de produção do terminal.

**Atualização documental** — O Codex registrou os resultados no diretório original do projeto. Naquele momento, a publicação e a validação do ambiente publicado estavam pendentes. Os testes de usabilidade com MEIs seguem sem execução confirmada.

**Revisão de credenciais** — O `.env` está ignorado e fora dos arquivos rastreados. A inspeção não encontrou correspondências com os cinco valores sensíveis locais em 115 arquivos rastreados e 19 arquivos estáticos do build local disponível. A revisão do código confirmou que a configuração sensível é consumida no servidor e que os logs de aplicação revisados não imprimem conexões ou segredos. Logs e artefatos da futura publicação ainda precisam de conferência após o release.

### Publicação na Vercel e validação inicial do cadastro

**Solicitação ao Codex, em síntese** — Investigar os erros de cadastro em produção em modo somente leitura. Depois da confirmação humana de que o fluxo funcionou, registrar os incidentes, as intervenções e o resultado nos documentos do projeto.

**Intervenções humanas** — Otávio publicou a aplicação na Vercel. O primeiro erro, de validação de origem, foi resolvido após o ajuste de `AUTH_URL` e novo deployment. Em seguida, o formulário apresentou uma mensagem genérica de falha na criação de usuário. O desenvolvedor responsável pelo Neon informou que a URL correta de conexão de produção ainda não havia sido disponibilizada ao responsável pela Vercel. Após revisão da configuração da conexão de produção, o desenvolvedor conseguiu concluir o cadastro. [Aplicação oficial](https://caixafacil-mei.vercel.app)

**Diagnóstico da IA** — A leitura do código delimitou a segunda falha à etapa de criação do usuário. A hipótese principal foi uma `DATABASE_URL` incorreta no deployment ativo. O tratamento genérico descarta a exceção original, que não foi confirmada nos logs. A instrumentação sanitizada foi proposta como opção de diagnóstico e permaneceu sem implementação.

**Resultado e evidência** — O desenvolvedor confirmou o cadastro de um usuário fictício e o início da sessão na aplicação publicada. A evidência visual relatada mostra o dashboard autenticado com saldo, receitas, despesas e faturamento inicialmente zerados. O plano de testes registra a cobertura parcial dos smoke tests. O Codex atualizou apenas a documentação, sem acessar o banco de produção ou repetir o cadastro.

### Tarefa 11 — Consolidação do deployment e da validação em produção

**Solicitação ao Codex, em síntese** — Confirmar o merge e a CI, consolidar a documentação da publicação, atualizar a matriz RF01–RF11 e o manual, e verificar quais PDFs podem ser versionados.

**Publicação e intervenções humanas** — Otávio integrou o PR #10 à `main` e publicou o CaixaFácil MEI v1.0.0. A falha de origem foi resolvida com o ajuste de `AUTH_URL` e novo deployment. A criação de usuários passou após a revisão da conexão com o banco de produção. Uma `DATABASE_URL` incorreta foi a hipótese principal durante o diagnóstico. A exceção original permanece sem confirmação nos logs. [Aplicação oficial](https://caixafacil-mei.vercel.app/) · [PR #10](https://github.com/otaviocsr/caixafacil-mei/pull/10)

**Evidências e resultados** — O Codex confirmou que a `main` remota aponta para o merge `12ca413` e que a execução nº 6 do GitHub Actions após o merge concluiu com sucesso. A CI cobre 118 testes automatizados, sendo 84 unitários e 34 de integração. Separadamente, o desenvolvedor relatou aprovação das 25 verificações manuais em produção, sem reprovações ou pendências no checklist. Foram cinco verificações de autenticação, sete de lançamentos, seis de contas, cinco de dashboard e Meu MEI e duas de navegação pelo celular e isolamento entre usuários. Os testes de usabilidade com MEIs reais seguem sem execução confirmada. [Execução da CI](https://github.com/otaviocsr/caixafacil-mei/actions/runs/47015966987) · [Plano de testes](../TestCasePlan.md)

**Escopo desta atualização** — O Codex atualizou a documentação e conferiu as regras de exclusão do Git. A validação funcional em produção foi realizada pelo desenvolvedor. O Codex não acessou o banco de produção nem executou deployments ou testes nessa etapa.

### Tarefa 13 — Auditoria final e preparação da branch acadêmica

**Autorização e preservação** — Em 03/12/2026, o desenvolvedor autorizou preparar a branch final após a disponibilização da apresentação. O Codex confirmou os três PDFs e a apresentação, atualizou as referências remotas e verificou que a árvore do HEAD local era idêntica à de `origin/main` em `12ca413`. Criou `docs/final-academic-delivery` a partir dessa referência. A comparação SHA-256 confirmou a preservação dos três documentos modificados e dos sete arquivos acadêmicos antes das atualizações documentais desta etapa.

**Auditoria dos artefatos** — O extrator recuperou texto em todas as páginas dos PDFs, com avisos de indexação em dois deles. O pacote PowerPoint passou a checagem de integridade ZIP. Foram extraídos os textos dos 12 slides e as 12 notas e identificadas as imagens incorporadas. A triagem do conteúdo extraído não identificou credenciais. A revisão visual da renderização e dos dados presentes nas capturas permanece pendente. O README passou a reunir os links das duas macroentregas e a identificar o PDF da Fase 3 como registro histórico.

**Resultados preservados** — RF01 a RF11 implementados, 118 testes automatizados aprovados (84 unitários e 34 de integração), CI pós-merge aprovada e 25 verificações manuais em produção aprovadas. Os testes de usabilidade com MEIs reais seguem sem confirmação. O versionamento definitivo aguarda aprovação.

**Preparação do versionamento** — Após a aprovação humana da preparação, atualizei as referências e criei `docs/deployment-preparation` a partir de `origin/develop` em `e534756`. A base tinha a mesma árvore de arquivos da branch anterior. Os hashes dos três documentos foram conferidos antes e depois da troca, sem conflito nem perda das edições.

**CI pós-merge** — Confirmei a execução nº 2 de `ci.yml` disparada por `push` em `develop` no commit de merge `e534756`. O GitHub registrou sucesso no job e nas etapas de lint, tipagem, migração e seed efêmeros, testes unitários e de integração e build. A contagem detalhada relatada na evidência anterior continua associada à execução nº 1. [Execução nº 2](https://github.com/otaviocsr/caixafacil-mei/actions/runs/46770310997)
