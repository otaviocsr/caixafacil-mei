# Registro de Utilização da IA

**CaixaFácil MEI · Macro Entrega 3**

## 1. Identificação do projeto

| Campo | Identificação |
|---|---|
| Instituição | Unifacisa |
| Curso | Análise e Desenvolvimento de Sistemas |
| Disciplina | Projeto Integrador – Vibe Coding |
| Professor | Jeremias Araújo |
| Integrantes | Otávio César Almeida Mendes e Gabriel Davi Rocha Nobelino |
| Projeto | CaixaFácil MEI |
| Data de entrega | 03/12/2026 |
| Recorte deste registro | Evidências disponíveis até 02/12/2026 |
| Repositório | [otaviocsr/caixafacil-mei](https://github.com/otaviocsr/caixafacil-mei) |

O CaixaFácil MEI é uma aplicação web voltada ao controle financeiro de microempreendedores individuais. O MVP reúne cadastro e autenticação, receitas e despesas, categorias padrão, contas a pagar e a receber, baixas, dashboard mensal e acompanhamento gerencial do limite anual. A IA apoiou a elaboração dos artefatos e o desenvolvimento. O MVP não incorpora IA como funcionalidade.

## 2. Ferramentas de IA utilizadas e respectivas finalidades

| Ferramenta | Finalidade | Evidência e alcance |
|---|---|---|
| Codex | Análise documental, implementação incremental, criação e execução de testes, diagnóstico de falhas, revisão técnica e documentação. | Interações disponíveis nesta conversa, [registro de desenvolvimento](../registro-desenvolvimento-ia.md) e descrições dos PRs. |
| ChatGPT | Apoio à conferência das evidências visuais da configuração manual do banco de produção. | Uso relatado pelo desenvolvedor em 02/12. A sessão e seus prompts integrais não estão disponíveis neste registro. |
| Claude | Apoio ao desenho dos protótipos de interface na Fase 2. | Uso registrado no [PDF de protótipos](../fase-2/04-Protótipos_de_Interface.pdf). A ferramenta também consta do Plano de Utilização de IA. As interações dessa fase não estão disponíveis para transcrição. |
| Claude Code, Copilot, Cursor e Gemini | Opções de assistência mencionadas no planejamento. | O plano as apresenta como alternativas. A execução com essas ferramentas não foi confirmada nas evidências consultadas. |

Git, GitHub Actions, Vitest e os demais comandos de lint, build e auditoria produziram evidências de engenharia. Seus resultados são registrados como verificações técnicas.

## 3. Metodologia de desenvolvimento assistido por IA

O [Plano de Utilização de IA](../fase-1/05-Plano_de_Utilização_de_IA.pdf) propõe selecionar uma história de usuário, revisar seus critérios, pedir um plano à IA, implementar e testar em mudanças pequenas, revisar o código e registrar o uso no Pull Request. Também prevê revisão humana e proíbe compartilhar credenciais e dados pessoais reais com as ferramentas.

Na execução documentada, os requisitos, decisões aprovadas e protótipos orientaram solicitações por tarefa. O Codex produziu análises, alterações e verificações locais. O desenvolvedor definiu prioridades, confirmou ambientes, fez testes no navegador e conduziu a configuração de produção. Git e Pull Requests registraram a integração. O [plano de testes](../../TestCasePlan.md) relaciona requisitos, casos automatizados e validações humanas.

Os resultados deste documento distinguem verificações executadas pelo Codex, relatos do desenvolvedor e estados observados no GitHub. Datas de commits e merges servem para localizar marcos. Quando o horário ou a data do prompt não está disponível, o registro evita inferi-los a partir do commit.

## 4. Registro cronológico das interações

| Data ou referência | Interação | Marco observável |
|---|---|---|
| 29/11/2026 | Análise inicial | Leitura dos dez PDFs das Fases 1 e 2, com 77 páginas, tabelas, diagramas e protótipos. |
| 30/11/2026, data dos commits | T01 e T02 | Estrutura Next.js, ADR, PostgreSQL, Prisma e primeira suíte com 12 testes aprovados. |
| 30/11/2026, data da execução registrada | T03 e estabilização | Cadastro, login e proteção de rotas. Falha intermitente relatada por um desenvolvedor e correção da preparação das conexões de teste. A implementação está no commit de 01/12. |
| 30/11/2026, data do commit | Integração documental complementar | README de `main` incorporado à branch do banco, preservando a contribuição registrada em `27d072e` e as instruções de PostgreSQL. |
| 01/12/2026, datas dos commits | T04 a T06 | Lançamentos e navegação, contas e baixas, dashboard e limite anual. A suíte chegou a 60, 85 e 105 testes aprovados, respectivamente. |
| 01/12/2026, data do commit | T07 | Revisão de segurança e qualidade, ajuste do percentual e workflow de CI. A suíte final atingiu 118 testes. |
| 02/12/2026 | T08 | Preparação e integração da documentação de release. Configuração manual do banco Neon de produção no commit `3b08601`. |
| 02/12/2026, data de referência da sessão | T09 | Consolidação deste registro acadêmico em Markdown. |

## 5. Prompts utilizados, objetivos, respostas e resultados

As citações a seguir são **trechos literais** dos prompts originais disponíveis nesta conversa. Os objetivos e resultados são sínteses. O restante das instruções dessas tarefas permanece no histórico da conversa. Os prompts integrais das Fases 1 e 2 e da sessão externa do ChatGPT não foram disponibilizados. As instruções de exemplo do Plano de Utilização de IA são modelos de planejamento e não contam como interações realizadas.

### Análise inicial — Codex

> Leia integralmente os dez PDFs disponíveis nessas pastas, incluindo diagramas, tabelas e protótipos de interface.

**Objetivo e resposta** — Entender problema, escopo, prioridades, arquitetura e riscos antes de implementar. A análise inicial conferiu os cinco PDFs de cada fase e identificou lacunas sobre a categoria de contas, a baixa concorrente, alterações de lançamentos vinculados e a publicação. Nenhum arquivo foi alterado nessa etapa. **Intervenção humana e evidência** — O responsável aprovou o relatório e decidiu como tratar esses pontos. Relatório inicial da conversa e [ADR 001](../adr/001-decisoes-aprovadas-implementacao.md).

### T01 — Estruturação do Next.js · Codex

> Inicialize o projeto Next.js na raiz do repositório existente, preservando o README, a pasta docs e os arquivos Git.

**Objetivo e resposta** — Criar uma base com App Router, TypeScript estrito, React, Tailwind, lint, Vitest, Prisma e uma página provisória. Lint, tipagem e build passaram. O Vitest encontrou zero arquivos nessa etapa. **Intervenção humana e evidência** — O responsável aprovou as decisões iniciais e informou a publicação da estrutura. Commit `c4838f4`, PR #1 e T01 no [registro de desenvolvimento](../registro-desenvolvimento-ia.md).

### T02 — PostgreSQL e Prisma · Codex

> Gere e revise a migração SQL inicial antes de aplicá-la.

**Objetivo e resposta** — Modelar as quatro entidades, garantir integridade e preparar bancos isolados. O Codex gerou o cliente, revisou a migração `20261130000000_initial` e aplicou-a em desenvolvimento e testes, após confirmação humana do destino. O seed idempotente preparou dez categorias. A suíte final aprovou 12 casos. **Intervenção humana e evidência** — O desenvolvedor provisionou o Neon, configurou as variáveis localmente e confirmou os destinos pelo painel. Commit `7735b0f`, PR #3 e casos BD e CFG do [plano de testes](../../TestCasePlan.md).

### Integração documental complementar — Codex

> Caso exista conflito no README.md, resolva-o preservando as contribuições do Otávio e as instruções mais recentes da implementação do PostgreSQL.

**Objetivo e resposta** — Conciliar o README do commit `27d072e` com as instruções da branch de persistência. O conflito ficou restrito ao README. A resolução preservou a visão do projeto e os comandos atuais. **Intervenção humana e evidência** — O desenvolvedor autorizou apenas o merge local sem commit automático. O histórico posterior registra a integração em `493b467`. O [registro de desenvolvimento](../registro-desenvolvimento-ia.md) separa a resolução assistida da publicação feita pelos integrantes.

### T03 — Cadastro e autenticação · Codex

> Utilize Auth.js com Credentials Provider e estratégia de sessão JWT, conforme a arquitetura documentada.

**Objetivo e resposta** — Implementar RF01 e RF02, com cadastro validado via Zod, senha em bcrypt, sessão JWT, proteção das rotas no servidor e logout. O primeiro ensaio HTTP do logout limpou o cookie, mas apontou para a raiz. O reteste confirmou o retorno direto ao login após ajuste. **Intervenção humana e evidência** — O desenvolvedor relatou 12 itens manuais aprovados, com o bloqueio por tentativas avaliado depois na T07. Commit `117644e`, PR #4 e seção AUTH do [plano de testes](../../TestCasePlan.md).

### Estabilização da suíte — Codex

> Investigue e corrija a causa da instabilidade.

**Objetivo e resposta** — Investigar a falha de `AUTH-I01`, relatada após 2.053 ms na aquisição da transação. O Codex mediu a diferença entre a primeira consulta e as consultas com a conexão aberta, serializou os arquivos de integração e explicitou os limites de aquisição e execução. As três execuções finais passaram com 28 testes cada. **Intervenção humana e evidência** — O desenvolvedor forneceu a mensagem de erro e relatou nova execução com 28 testes aprovados e build concluído. [Verificação de estabilidade no plano de testes](../../TestCasePlan.md).

### T04 — Receitas, despesas e navegação · Codex

> Implemente os requisitos RF03 a RF07, seguindo integralmente a documentação das Fases 1 e 2, os protótipos de interface e as decisões arquiteturais registradas.

**Objetivo e resposta** — Implementar cadastro, edição, exclusão, categorias, filtros e totais independentes da paginação. Foram usados centavos inteiros, busca por titular e cache SWR isolado por sessão. A suíte passou com 60 casos, incluindo paginação automatizada com 21 registros. **Intervenção humana e evidência** — O desenvolvedor relatou 15 itens aprovados e cadastrou cinco lançamentos fictícios em `development`. A paginação manual acima de 20 foi confirmada posteriormente na T07. Commit `4de73d7`, PR #5 e casos FIN do [plano de testes](../../TestCasePlan.md).

### T05 — Contas e baixa automática · Codex

> O teste de concorrência deve utilizar transações efetivamente concorrentes, e não apenas duas operações sequenciais.

**Objetivo e resposta** — Implementar RF08 e RF09 com baixa transacional e idempotente. O teste confirmou duas sessões PostgreSQL concorrentes, a espera pelo bloqueio e a existência de um só lançamento. Outro teste induziu uma violação real de unicidade para conferir o rollback. A suíte aprovou 85 casos. **Intervenção humana e evidência** — O desenvolvedor relatou 16 itens aprovados e verificou as baixas de duas contas fictícias e o bloqueio de alterações diretas dos lançamentos vinculados. Commit `7ff526e`, PR #6 e casos CTA do [plano de testes](../../TestCasePlan.md).

### T06 — Dashboard e limite anual · Codex

> A classificação deve utilizar valores exatos em centavos, sem depender do arredondamento visual do percentual.

**Objetivo e resposta** — Implementar RF10 e RF11. O dashboard agrega movimentos realizados e mostra contas abertas separadamente. Meu MEI soma receitas anuais, classifica os marcos de 80% e 100% e sinaliza anos sem configuração. A suíte aprovou 105 testes. **Intervenção humana e evidência** — O desenvolvedor marcou 16 itens como concluídos e relatou prints de atenção em R$ 67.849,99, situação crítica em R$ 97.849,99 com restante zero e consulta de 2025 sem limite configurado. Solicitou ajuste na formatação do percentual. Commit `a6565c9`, PR #7 e casos RES do [plano de testes](../../TestCasePlan.md).

### T07 — Revisão de código e integração contínua · Codex

> A partir desta tarefa, o escopo funcional do MVP está congelado. Priorize estabilidade, segurança, qualidade, rastreabilidade e preparação para deployment.

> Utilize PostgreSQL temporário dentro do próprio ambiente do GitHub Actions para os testes de integração.

**Objetivo e resposta** — Revisar segurança e qualidade, corrigir confiança no cabeçalho de IP, dados antigos no cache e ambiguidades de arredondamento, e configurar CI isolada. O workflow passou a usar dois PostgreSQL 16 descartáveis. Treze casos unitários foram adicionados e três rodadas de 118 testes passaram. **Intervenção humana e evidência** — O desenvolvedor aprovou oito itens manuais, incluindo paginação, bloqueio e liberação de login e percentuais de fronteira, e informou a primeira execução remota da CI. Commit `6898fc6`, PR #8 e [workflow](../../.github/workflows/ci.yml).

### T08 — Preparação do deployment · Codex

> Nesta primeira etapa, prepare o deployment, mas aguarde autorização humana específica antes de executar operações no banco de produção ou publicar a aplicação.

**Objetivo e resposta** — Conferir branches e PRs, avaliar permissões da Vercel, separar variáveis por ambiente e documentar a migração, o seed e os smoke tests. As alterações documentais foram preservadas na branch `docs/deployment-preparation`. **Intervenção humana e evidência** — O desenvolvedor aprovou a preparação para versionamento e manteve a exigência de autorização específica. Commit `6f9245c`, PR #9 e [README](../../README.md).

### Configuração manual de produção — Desenvolvedor humano com auxílio do ChatGPT

> A configuração do banco de produção foi executada manualmente pelo desenvolvedor humano em 02/12/2026.

O trecho acima é do **relato original nesta conversa**, entregue após a operação. O prompt integral da sessão de apoio do ChatGPT e sua resposta não foram disponibilizados. **Objetivo e resultado** — O desenvolvedor preparou o PostgreSQL da branch `production` em um `git worktree` isolado no commit `3b08601`. Relatou instalação das dependências, geração do Prisma Client, aplicação da migração, status atualizado e seed de dez categorias. A conferência encontrou cinco tabelas, um registro de migração, todas as categorias com `padrao = TRUE` e `usuarioId = NULL`, e `Usuario`, `Conta` e `Lancamento` vazias. O desenvolvedor conferiu as evidências visuais com auxílio do ChatGPT e removeu as variáveis temporárias do terminal. O Codex atualizou os documentos a partir do relato. **Evidência** — Relato humano e registros correspondentes no [README](../../README.md) e no [plano de testes](../../TestCasePlan.md).

### T09 — Consolidação acadêmica · Codex

> Consolide as informações necessárias para a elaboração do documento Registro_de_Utilização_da_IA.pdf.

**Objetivo e resposta** — Organizar o histórico e cruzar registros locais, documentação acadêmica e metadados do GitHub. O resultado é esta base em Markdown, com atribuição das evidências e indicação de lacunas. **Intervenção humana** — O desenvolvedor forneceu os dados acadêmicos e solicitou revisão antes da elaboração do PDF definitivo.

## 6. Erros identificados, intervenções humanas e correções

| Ocorrência | Diagnóstico e correção | Resultado verificado |
|---|---|---|
| Instalação e qualidade da base | A rede do sandbox bloqueou o npm. Após autorização, a instalação prosseguiu. Plugins do Next.js rejeitaram ESLint 10. A linha 9 foi mantida para compatibilidade. Um alerta transitivo do Prisma foi tratado com override restrito a `@prisma/config`. | Lint, tipagem e build passaram. ESLint 9 fora de suporte continua documentado. |
| Três falhas de asserção na T02 | O banco devolvia o SQLSTATE esperado, mas o Prisma o expunha em um campo interno do erro do adaptador. As asserções foram ajustadas ao formato observado. | 12 de 12 casos na rodada final. |
| Falha intermitente em `AUTH-I01` | O desenvolvedor relatou 27 aprovações e uma falha ao abrir a transação. O `maxWait` padrão era 2 s, separado dos 15 s de execução. Em `testing`, a primeira consulta levou 1.631 ms, a seguinte 50 ms e a abertura após aquecimento 102 ms. O estado de suspensão no instante da falha não foi confirmado. | Aquecimento com `SELECT 1`, testes de integração em série, aquisição de até 10 s e execução de 15 s. Asserções e rollback preservados, sem retries. Três rodadas finais de 28 aprovados em 11,85 s, 11,60 s e 9,94 s. |
| Aviso de depreciação de `pg` | O rastreamento mostrou consultas enfileiradas na mesma conexão do adaptador. BD-02 reproduziu o aviso isoladamente na leitura das relações. | Caso aprovado. Aviso mantido visível e versões preservadas. |
| Segurança, cache e apresentação na T07 | A revisão limitou a confiança em cabeçalhos de IP a proxies reconhecidos, limpou resultados cacheados e tratou arredondamento ambíguo nos limiares. | O desenvolvedor relatou a aprovação da regressão no navegador e os testes automatizados passaram. |

## 7. Decisões técnicas e justificativas

- **Prisma e PostgreSQL desde o desenvolvimento.** A equipe aprovou a substituição do SQLite e separou `development`, `testing` e `production`. O uso de migrations versionadas e seed idempotente reduziu diferenças de configuração.
- **Contas e lançamentos vinculados.** A categoria tornou-se obrigatória em contas. A baixa usa atualização condicionada ao estado `ABERTA` e grava o lançamento na mesma transação. A restrição única do vínculo evita duplicidade. O MVP protege a edição e a exclusão direta do lançamento gerado.
- **Precisão e períodos.** Valores são armazenados em centavos inteiros. Datas civis seguem `America/Sao_Paulo`. O parâmetro gerencial de 2026 é R$ 81.000,00 e a configuração por ano evita reutilizar esse valor em períodos sem configuração. O arredondamento de tela não determina a classificação.
- **Autorização e privacidade.** As rotas usam o titular da sessão, as escritas verificam a origem e as consultas e caches respeitam esse isolamento. As verificações usaram dados fictícios. O limitador de login opera por instância.
- **CI e release.** A CI usa bancos descartáveis e valores efêmeros. O ambiente de release usa geração do cliente no build e configuração de migração separada. As operações no banco de produção foram conduzidas pelo desenvolvedor, em worktree isolado.

As decisões aprovadas estão no [ADR 001](../adr/001-decisoes-aprovadas-implementacao.md) e o procedimento de release no [README](../../README.md).

## 8. Validações humanas e automatizadas

| Marco automatizado | Resultado registrado |
|---|---|
| T01 | Lint, tipagem e build aprovados. Zero testes descobertos no Vitest. |
| T02 | 12 aprovados, sendo três unitários e nove de integração. |
| T03 | 28 aprovados, sendo 14 unitários e 14 de integração. Sete verificações HTTP separadas. |
| T04 e T05 | 60 e 85 aprovados, respectivamente, incluindo as regressões anteriores. |
| T06 | 105 aprovados, sendo 71 unitários e 34 de integração. Oito verificações HTTP separadas. |
| T07 | 118 aprovados em cada uma de três rodadas completas, sendo 84 unitários e 34 de integração. Durações de 33,14 s, 31,89 s e 31,30 s. |
| CI nº 1 | Sucesso confirmado no GitHub. A evidência visual relatada registra 1 min 16 s, 84 unitários em oito arquivos, 34 de integração em cinco arquivos e zero reprovados. |

As validações humanas relatadas somaram 12 itens na T03, 15 na T04, 16 na T05, 16 itens marcados como concluídos na T06 e oito na T07. Esses números pertencem a checklists por etapa. A T07 confirmou duas verificações que antes estavam pendentes, paginação manual acima de 20 e bloqueio de login com liberação após 15 minutos. Também confirmou a apresentação do percentual nos limiares e a responsividade a 320 px. Os prints relatados da T06 são registrados separadamente do checklist. [Plano, matriz RF01–RF11 e evidências](../../TestCasePlan.md)

Nas validações manuais em `development`, o desenvolvedor relatou cinco lançamentos fictícios na T04, com R$ 2.350,00 em receitas e R$ 630,00 em despesas, e saldo esperado de R$ 1.720,00. Após as duas baixas da T05, confirmou sete lançamentos, R$ 3.050,00 em receitas, R$ 830,00 em despesas e contas em aberto zeradas. O saldo esperado era R$ 2.220,00. Os valores descrevem o cenário fictício da validação.

A conferência do banco Neon de produção foi uma validação de preparação da infraestrutura. Os smoke tests da aplicação publicada e os testes de usabilidade com MEIs reais permanecem sem execução confirmada.

## 9. Evidências de commits, Pull Requests e integração contínua

| Trabalho | Commit de referência | Pull Request ou integração |
|---|---|---|
| Estrutura inicial | `c4838f4` | [PR #1](https://github.com/otaviocsr/caixafacil-mei/pull/1), integrado em `c2bd120). |
| Persistência e README | `7735b0f`, `27d072e`, `493b467` | [PR #3](https://github.com/otaviocsr/caixafacil-mei/pull/3), integrado em `551f81a`. |
| Autenticação e estabilidade | `117644e` | [PR #4](https://github.com/otaviocsr/caixafacil-mei/pull/4), integrado em `7e5ffe8). |
| Lançamentos | `4de73d7` | [PR #5](https://github.com/otaviocsr/caixafacil-mei/pull/5), integrado em `3fab06a`. |
| Contas e baixas | `7ff526e` | [PR #6](https://github.com/otaviocsr/caixafacil-mei/pull/6), integrado em `e718f8f`. |
| Dashboard e Meu MEI | `a6565c9` | [PR #7](https://github.com/otaviocsr/caixafacil-mei/pull/7), integrado em `a2c49c3`. |
| Qualidade e CI | `6898fc6` | [PR #8](https://github.com/otaviocsr/caixafacil-mei/pull/8), integrado em `e534756`. |
| Preparação documental e referência do release | `6f9245c`, `3b08601` | [PR #9](https://github.com/otaviocsr/caixafacil-mei/pull/9), integrado em `3b08601`. |
| Candidato à integração em `main` | `3b08601` | [PR #10](https://github.com/otaviocsr/caixafacil-mei/pull/10), aberto na consulta de 02/12/2026. |

O GitHub registrou sucesso na [execução nº 1](https://github.com/otaviocsr/caixafacil-mei/actions/runs/46742317938) do PR #8, na [nº 2](https://github.com/otaviocsr/caixafacil-mei/actions/runs/46770310997) pós-merge em `develop), na [nº 3](https://github.com/otaviocsr/caixafacil-mei/actions/runs/46911442310) da branch documental, na [nº 4](https://github.com/otaviocsr/caixafacil-mei/actions/runs/46928140676) em `develop` e na [nº 5](https://github.com/otaviocsr/caixafacil-mei/actions/runs/46949226628) com o commit candidato ao release. A contagem de 118 testes relatada na evidência visual remota está associada à execução nº 1.

### Fontes consultadas

- **Fase 1** — Documento de Visão, Especificação de Requisitos, Histórias de Usuário, Product Backlog e Plano de Utilização de IA. O plano foi relido na consolidação.
- **Fase 2** — Documento de Arquitetura de Software, Diagramas de Modelagem, Modelo de Dados, Protótipos de Interface e Estrutura Técnica do Projeto. A síntese usa a leitura integral e a conferência visual registradas na análise inicial desta conversa.
- **Registros locais** — [Registro de desenvolvimento e IA](../registro-desenvolvimento-ia.md), [TestCasePlan.md](../../TestCasePlan.md), [README.md](../../README.md), [ADR 001](../adr/001-decisoes-aprovadas-implementacao.md), [workflow da CI](../../.github/workflows/ci.yml) e histórico local do Git.
- **Evidências remotas e humanas** — Pull Requests e GitHub Actions vinculados nesta seção e histórico disponível da conversa com o desenvolvedor. Onde os arquivos originais dos prints não foram disponibilizados, o relato foi atribuído ao desenvolvedor.

## 10. Considerações finais

O uso de IA ajudou a transformar critérios documentados em código, testes e instruções de operação. Os momentos em que o desenvolvedor confirmou a identidade dos bancos, reproduziu a falha de transação, verificou os fluxos no navegador e executou a preparação de produção mostram onde a supervisão humana foi necessária. O MVP RF01–RF11 tem implementação e rastreabilidade documentadas, com 118 testes aprovados na etapa final de qualidade.

Para completar o PDF acadêmico, os integrantes podem anexar, quando disponíveis, capturas sanitizadas das validações, os prompts originais das Fases 1 e 2 e da sessão externa de apoio à conferência do Neon, e a identificação dos revisores por interação quando houver registro. A evidência da publicação na Vercel precisa incluir URL, revisão publicada e resultados dos smoke tests depois de executados. Uma eventual validação de usabilidade com MEIs reais deverá ter registro próprio. Até o recorte desta consolidação, a publicação na Vercel, os smoke tests do ambiente publicado e a usabilidade com MEIs reais permanecem sem comprovação.
