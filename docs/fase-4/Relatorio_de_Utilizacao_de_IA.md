# Relatório de Utilização de IA — CaixaFácil MEI

**Macro Entrega 4 · Versão 1.0.0**

| Informação | Identificação |
|---|---|
| Instituição | Unifacisa |
| Curso | Análise e Desenvolvimento de Sistemas |
| Disciplina | Projeto Integrador – Vibe Coding |
| Professor | Jeremias Araújo |
| Integrantes | Otávio César Almeida Mendes e Gabriel Davi Rocha Nobelino |
| Projeto | CaixaFácil MEI |
| Data de entrega | 03/12/2026 |
| Aplicação | [CaixaFácil MEI na Vercel](https://caixafacil-mei.vercel.app/) |
| Repositório | [otaviocsr/caixafacil-mei](https://github.com/otaviocsr/caixafacil-mei) |

## 1. Introdução

O CaixaFácil MEI é uma aplicação web de gestão financeira simplificada para microempreendedores individuais. O MVP reúne cadastro e autenticação, lançamentos de receitas e despesas, contas a pagar e receber, baixa automática, dashboard mensal e acompanhamento gerencial do faturamento anual.

Este relatório avalia como a inteligência artificial influenciou as decisões e a qualidade da entrega, a partir dos documentos de planejamento, do registro de desenvolvimento, do histórico Git e das validações. O Registro de Utilização de IA da Macro Entrega 3 contém o histórico detalhado das interações. Neste relatório, os episódios são usados para discutir os resultados e os limites da metodologia.

## 2. Objetivos da utilização de inteligência artificial

O plano inicial definiu a IA como apoio ao desenvolvimento. Os objetivos incluíam identificar ambiguidades nos requisitos, transformar histórias em critérios testáveis, comparar soluções técnicas, apoiar implementação e testes e melhorar a clareza da documentação. As decisões seriam revisadas pela equipe, com mudanças pequenas, dados fictícios e proteção de segredos. A aplicação entregue usa regras de negócio programadas e dados registrados pelos usuários.

## 3. Ferramentas de IA efetivamente utilizadas

| Ferramenta | Uso identificado | Base da atribuição |
|---|---|---|
| Claude | Propostas de arquitetura e modelagem e apoio aos protótipos de interface na Fase 2. | O Documento de Arquitetura e o documento de Protótipos identificam a ferramenta. Os prompts integrais dessas sessões não estão disponíveis nas fontes consultadas. |
| ChatGPT | Apoio ao planejamento, à formulação de prompts e à orientação técnica. Ajudou na análise de resultados e na investigação da falha de cadastro, na conferência de evidências da configuração do banco de produção e na revisão de documentos acadêmicos. | Histórico e relatos do desenvolvedor. Os textos integrais de sessões externas não estão disponíveis. |
| Codex | Leitura dos artefatos, implementação incremental, investigação técnica, revisão de código, criação e execução de testes e atualização da documentação. | Registro de desenvolvimento, histórico de interações, plano de testes e alterações versionadas. |

O plano também citava Claude Code, Copilot, Cursor e Gemini como opções. O registro disponível não confirma o uso dessas ferramentas. GitHub Actions, Vitest, Neon e Vercel participaram como infraestrutura de validação e hospedagem.

## 4. Metodologia de desenvolvimento assistido por IA

A equipe dividiu o trabalho em tarefas de preparação, persistência, autenticação, lançamentos, contas, dashboard, qualidade e publicação. Os prompts indicavam requisitos, critérios de aceitação, ambiente permitido e operações reservadas aos desenvolvedores. Entre as etapas, a revisão humana autorizava o avanço e registrava verificações manuais ou correções necessárias.

Branches por funcionalidade e pull requests permitiram relacionar mudanças ao escopo aprovado. Nos diagnósticos mais sensíveis, como a falha de cadastro em produção, a equipe iniciou pela leitura do código e pela avaliação de hipóteses. As configurações de produção ficaram sob controle humano.

## 5. Divisão de responsabilidades entre desenvolvedores e ferramentas

| Responsável | Atuação |
|---|---|
| Equipe | Definir prioridades, aprovar decisões, revisar o código e os resultados, administrar GitHub, Neon e Vercel, proteger credenciais e validar a aplicação no navegador. |
| Otávio César Almeida Mendes | Integrar o PR #10 à `main` e publicar a aplicação na Vercel, conforme o histórico registrado. |
| Ferramentas de IA | Propor alternativas, explicar o código, elaborar mudanças sob escopo autorizado, executar verificações nos ambientes permitidos e registrar resultados com suas fontes. |

As evidências distinguem ações da equipe e ações das ferramentas. Quando o registro identifica apenas “desenvolvedor humano”, conserva-se essa atribuição coletiva.

## 6. Contribuições da IA no planejamento e levantamento de requisitos

O Documento de Visão delimitou o problema. A especificação, as histórias, os critérios de aceitação e o backlog permitiram transformar esse contexto em tarefas verificáveis. Os diagramas e protótipos da Fase 2 serviram de referência para a implementação e a validação de fluxos. O ChatGPT apoiou a organização das etapas e dos prompts, enquanto o Codex fez uma análise documental inicial antes da implementação.

A priorização de RF01 a RF11 e PB01 a PB13 forneceu um critério para recusar ampliações do MVP. A contribuição documentada nessa fase foi organizar e interpretar informações disponíveis. A validação do problema e da usabilidade com MEIs reais permanece sem confirmação.

## 7. Contribuições na arquitetura e modelagem de dados

A revisão crítica da Fase 2 registrou propostas do Claude e as decisões da equipe. A sugestão de microsserviços foi rejeitada devido ao custo operacional para uma equipe pequena. A equipe manteve um monólito modular, adotou valores inteiros em centavos e escolheu cookies `HttpOnly` para o token de sessão. Aceitou a unicidade do vínculo entre conta e lançamento e decidiu definir a categoria já no cadastro da conta.

No início da implementação, a equipe revisou o plano de usar SQLite localmente e adotou PostgreSQL também em desenvolvimento e testes. A escolha permitiu exercitar migrations, restrições e concorrência no mesmo tipo de banco usado em produção. Em contrapartida, exigiu configuração de conexões separadas e tratamento de variações de latência. O Codex implementou a persistência com Prisma e as verificações de isolamento. A equipe configurou as branches `development`, `testing` e `production` no Neon.

## 8. Contribuições na implementação das funcionalidades

O Codex implementou RF01 a RF11 sobre a base Next.js, TypeScript e Prisma. O trabalho progrediu da autenticação e da proteção de rotas para o CRUD de lançamentos, os filtros, as contas e a visão financeira. As regras de titularidade são verificadas no servidor. A baixa usa transação e restrição de unicidade para vincular um único lançamento a cada conta baixada.

O ajuste do percentual de faturamento mostra o valor da revisão humana. A equipe observou excesso de casas decimais e pediu uma apresentação mais clara. A interface passou a exibir duas casas e a sinalizar proximidade dos marcos de 80% e 100% quando o arredondamento poderia sugerir uma classificação diferente. A situação continua calculada em centavos exatos.

## 9. Contribuições na elaboração e execução de testes

O Codex derivou testes dos critérios de aceitação, incluindo validação de entradas, isolamento de usuários, agregações financeiras, limites de faturamento e baixas repetidas ou concorrentes. Os testes unitários exercitam regras e formatação. As integrações conferem persistência, transações e restrições do PostgreSQL. O plano de testes vincula os casos aos requisitos e mantém separado o checklist humano do navegador.

Quando o desenvolvedor relatou 27 aprovações e uma falha em `AUTH-I01`, a abertura da transação havia ultrapassado aproximadamente dois segundos. A investigação em `testing` registrou uma primeira consulta de 1.631 ms e a seguinte de 50 ms. A suspensão do banco no instante da falha não foi confirmada. A solução combinou aquecimento da conexão, execução em série e aumento do prazo de aquisição de 2 s para 10 s, com 15 s de execução da transação. As asserções e o rollback foram preservados, sem novas tentativas automáticas. Três execuções consecutivas aprovaram os 28 testes após o ajuste.

## 10. Contribuições na revisão de código e segurança

Na Tarefa 07, o Codex revisou autenticação, titularidade, validação de entrada, cache e exposição de segredos. Um achado relevante foi a confiança implícita em cabeçalhos de IP, capazes de influenciar o limitador se enviados diretamente pelo cliente. A correção restringiu a leitura ao cabeçalho gerenciado da Vercel ou à configuração explícita de um proxy confiável que substitua o cabeçalho. Foram acrescentados testes sobre a origem do cabeçalho e o bloqueio até a expiração. O desenvolvedor confirmou no navegador o bloqueio e a liberação após 15 minutos.

A revisão também tratou dados desatualizados no cache e inconsistências visuais nos percentuais. Esses resultados sustentam verificações específicas. A proteção distribuída contra tentativas de login e o comportamento sob carga permanecem além das evidências obtidas.

## 11. Contribuições na integração contínua e deployment

O Codex configurou o GitHub Actions para instalar dependências pelo lockfile, gerar o Prisma Client, rodar lint, tipagem, testes e build. A CI usa dois serviços PostgreSQL 16 descartáveis para separar os destinos de desenvolvimento e teste, com migrations e seed no próprio ambiente da execução. As credenciais do Neon ficam fora da CI.

A equipe preparou o banco de produção em um `git worktree` isolado no commit `3b08601`, aplicou a migração versionada e conferiu o seed das dez categorias padrão. Otávio integrou o PR #10 e publicou o sistema na Vercel. A execução nº 6 do GitHub Actions, disparada pelo push do merge `12ca413`, passou. Os incidentes de configuração ocorridos na Vercel mostram que esse resultado depende do ambiente testado. O workflow valida código e persistência efêmera. A validação na aplicação publicada complementa essa evidência. [PR #10](https://github.com/otaviocsr/caixafacil-mei/pull/10) · [CI pós-merge](https://github.com/otaviocsr/caixafacil-mei/actions/runs/47015966987)

## 12. Contribuições na documentação acadêmica

O Codex apoiou a elaboração do README, do plano de testes, da matriz RF01 a RF11, do registro de uso de IA e do Manual do Usuário. O ChatGPT participou da revisão do Registro da Macro Entrega 3 e do Manual da Macro Entrega 4, conforme relato do desenvolvedor. As versões em PDF desses dois artefatos precedem este relatório.

A distinção entre resultados automatizados, checklists humanos e evidências visuais evita atribuir aos prints a validação de todos os critérios. Também foram separados os prompts efetivamente registrados dos exemplos do plano inicial e dos resumos de sessões externas.

## 13. Principais dificuldades encontradas

| Dificuldade | Resposta e evidência |
|---|---|
| Instabilidade na aquisição de transação nos testes | A equipe investigou a diferença entre consulta inicial e conexão aquecida. A suíte estabilizou nas três execuções registradas após o ajuste. |
| Compatibilidade entre ESLint e os plugins do Next.js | A tentativa com ESLint 10 encontrou incompatibilidade de dependências pares. A equipe manteve ESLint 9.39.5 para preservar as verificações e registrou a atualização futura. |
| Falha na validação de origem na Vercel | A equipe corrigiu `AUTH_URL` e executou novo deployment. O cadastro passou pela verificação de origem após o ajuste. |
| Falha na criação de usuários em produção | O cadastro passou após revisão da configuração da conexão de produção. Uma `DATABASE_URL` incorreta foi a hipótese principal, pois a conexão correta ainda não havia sido disponibilizada ao responsável pela Vercel durante o diagnóstico. O código retornava mensagem genérica e a exceção original não foi confirmada nos logs. |

## 14. Limitações e riscos da utilização de IA

- **Validação incompleta de sugestões.** Uma proposta plausível pode usar uma dependência incompatível, presumir um ambiente diferente ou interpretar incorretamente uma regra do MEI. O projeto documenta limites por ano e apresenta o acompanhamento como gerencial. Novos parâmetros exigem conferência em fonte oficial.
- **Privacidade e diagnóstico.** Prompts e logs devem usar dados fictícios e omitir credenciais, URLs de conexão, dados pessoais e mensagens brutas de exceção. Para falhas futuras semelhantes às do cadastro, foi proposta instrumentação sanitizada de etapa, classe e código. Ela não foi implementada nessa investigação.
- **Aviso do driver `pg`.** O adaptador PostgreSQL emitiu um aviso de depreciação relacionado ao enfileiramento de consultas na conexão. O aviso persistiu com a suíte aprovada e permanece documentado para revisão de compatibilidade futura.
- **Rate limit por instância.** Os contadores de tentativas de login vivem em memória, reiniciam com o processo e não são compartilhados entre instâncias. A verificação de cabeçalhos reduz a confiança em dados fornecidos pelo cliente, enquanto o limite continua local a cada instância.
- **Manutenção do ESLint.** A versão utilizada está fora de suporte. Uma atualização futura depende de compatibilidade com a configuração e os plugins do Next.js.
- **Validação com usuários finais.** As verificações registradas comprovam comportamento funcional nos cenários exercitados. A facilidade de uso para MEIs reais segue sem validação confirmada.

## 15. Intervenções humanas e decisões técnicas

A equipe aprovou o escopo, a adoção de PostgreSQL nos três ambientes, as regras monetárias, a categoria obrigatória na conta e a integridade dos lançamentos de baixa. Conferiu os destinos do Neon, configurou as credenciais localmente e na hospedagem, registrou a preparação do banco de produção e gerenciou os merges no GitHub. O diagnóstico da falha em produção só ganhou uma hipótese prioritária quando o responsável informou que ainda não havia disponibilizado a conexão correta à pessoa que operava a Vercel.

Os desenvolvedores também detectaram a falha intermitente de teste, solicitaram a revisão da formatação de percentuais, verificaram as regressões no navegador e realizaram as 25 verificações em produção. Essas intervenções cobriram situações que dependiam do contexto do projeto, da infraestrutura ou da observação da interface.

## 16. Avaliação crítica da metodologia Vibe Coding

A decomposição em tarefas funcionou melhor quando o prompt continha critérios de aceitação, fontes do projeto e limites operacionais. A IA pôde produzir mudanças revisáveis, enquanto os integrantes decidiram o que entraria no MVP. A baixa automática exemplifica esse resultado. A instrução de evitar duplicidade se materializou em uma restrição do banco, uma transação e um teste de concorrência.

O processo exigiu supervisão especialmente quando um resultado automatizado parecia suficiente. A CI aprovada coexistiu com falhas na Vercel, e a regra exata de faturamento coexistiu com uma apresentação visual ambígua. Em ambos os casos, a observação humana orientou o próximo passo. Os registros sustentam uma avaliação da cobertura alcançada e do tratamento de problemas. Não foram coletadas métricas que permitam estimar produtividade ou economia de tempo atribuível à IA.

## 17. Resultados quantitativos e qualitativos

| Indicador | Resultado confirmado | Evidência |
|---|---|---|
| Escopo obrigatório | 11 requisitos implementados, RF01 a RF11 | Matriz de rastreabilidade no plano de testes |
| Testes unitários | 84 aprovados | Suíte automatizada |
| Testes de integração | 34 aprovados | Suíte com PostgreSQL isolado |
| Total automatizado | 118 aprovados | Soma dos testes unitários e de integração |
| Verificações em produção | 25 aprovadas, zero reprovadas e nenhuma pendência no checklist executado | Relato humano e registros PROD-01 a PROD-25 |
| Entrega e CI | Aplicação na Vercel, PostgreSQL no Neon, PR #10 integrado à `main` e CI pós-merge aprovada | Aplicação oficial, GitHub e registro do deployment |

A suíte evoluiu de 12 para 28, 60, 85, 105 e 118 testes ao longo das etapas. Entre os resultados qualitativos, destacam-se a rastreabilidade dos requisitos, a execução de testes de concorrência da baixa, a classificação de faturamento coerente com o valor exibido e a verificação humana do isolamento entre dois usuários em produção.

## 18. Lições aprendidas e oportunidades de melhoria

- Usar os critérios de aceitação como base dos prompts e conservar mudanças pequenas para facilitar a revisão em pares.
- Registrar ambiente, commit, execução e fonte junto de cada evidência, distinguindo relato, resultado observado e hipótese.
- Planejar logs sanitizados para falhas operacionais e manter uma conferência de destino, escopo e responsável pelas variáveis antes de publicar.
- Reavaliar as versões do ESLint e do adaptador PostgreSQL com testes de regressão. Avaliar um limitador compartilhado se a aplicação passar a exigir proteção uniforme entre instâncias.
- Conduzir sessões futuras de usabilidade com MEIs, com critérios, registros de observação e participação consentida.

## 19. Considerações finais

A entrega demonstra que a IA pode apoiar requisitos, implementação, testes e documentação quando a equipe mantém critérios de aprovação e verifica as evidências. A combinação de testes isolados, revisão humana e validação no ambiente publicado permitiu entregar os onze requisitos obrigatórios e corrigir dificuldades que surgiram em etapas diferentes. As limitações de observabilidade, manutenção e validação com usuários finais continuam relevantes para uma evolução do produto.

## 20. Referências

- Equipe CaixaFácil MEI. *Plano de Utilização de IA*, versão 1.0, novembro de 2026, e demais documentos da Fase 1. [Plano de IA](../fase-1/05-Plano_de_Utilização_de_IA.pdf) · [Visão, requisitos, histórias e backlog](../fase-1/)
- Equipe CaixaFácil MEI. *Documento de Arquitetura de Software*, *Diagramas de Modelagem*, *Modelo de Dados*, *Protótipos de Interface* e *Estrutura Técnica do Projeto*. [Documentos da Fase 2](../fase-2/)
- Equipe CaixaFácil MEI. Registros de interação, decisões e intervenções humanas. [Registro de desenvolvimento](../registro-desenvolvimento-ia.md) · [Registro da Macro Entrega 3](../fase-3/Registro_de_Utilizacao_da_IA.md)
- Equipe CaixaFácil MEI. Documentação de execução, manutenção e validação funcional. [README](../../README.md) · [Plano de testes e matriz de rastreabilidade](../../TestCasePlan.md) · [Manual do Usuário](Manual_do_Usuario.md)
- Equipe CaixaFácil MEI. Histórico de implementação e revisões. [Commits](https://github.com/otaviocsr/caixafacil-mei/commits/main/) · [Pull Requests encerrados](https://github.com/otaviocsr/caixafacil-mei/pulls?q=is%3Apr+is%3Aclosed) · [PR #10](https://github.com/otaviocsr/caixafacil-mei/pull/10)
- GitHub Actions. Execução nº 6 disparada pelo merge da release. [Resultado da integração contínua](https://github.com/otaviocsr/caixafacil-mei/actions/runs/47015966987)
