# Plano de testes — Persistência PostgreSQL

## Configuração e dados

Vitest executa `tests/integration/database.test.ts` em `testing`. A configuração exige `TEST_DATABASE_URL` e `TEST_DIRECT_URL` e compara os endpoints com os de desenvolvimento antes de criar o cliente de testes. Prepare o schema com as migrações versionadas e execute `npm.cmd test`.

Os usuários fictícios usam identificadores únicos e o domínio reservado `example.invalid`. As transações de dados fictícios sempre terminam em rollback. As categorias padrão são registros permanentes do seed previsto pelo projeto.

| ID | Caso | Resultado esperado e critério |
|---|---|---|
| BD-01 | Conexão | O PostgreSQL de testes responde a `SELECT 1`. |
| BD-02 | Persistência e relacionamentos | A leitura de uma conta retorna usuário, categoria e lançamento esperados, preservando centavos e datas civis. |
| BD-03 | E-mail duplicado | A segunda criação com o mesmo e-mail retorna `P2002`. |
| BD-04 | E-mail não normalizado | O PostgreSQL rejeita maiúsculas com SQLSTATE `23514`. |
| BD-05 | Duplo vínculo de conta | Um segundo lançamento para a mesma conta retorna `P2002`. |
| BD-06 | Categoria incompatível | O PostgreSQL rejeita uma conta a pagar com categoria de receita com SQLSTATE `23514`. |
| BD-07 | Categoria de outro titular | O PostgreSQL rejeita referência a categoria privada de outro titular com SQLSTATE `23514`. |
| BD-08 | Conta de outro titular | O vínculo cruzado retorna `P2003`. |
| BD-09 | Seed idempotente | A segunda execução insere zero itens e a consulta retorna as dez categorias documentadas. |
| CFG-01 | URL de teste ausente | A validação falha antes de tentar uma conexão. |
| CFG-02 | Endpoint compartilhado | A validação rejeita o mesmo endpoint, inclusive quando a URL da aplicação usa o pooler. |
| CFG-03 | Alvo incorreto em testes | O processo em modo de testes rejeita `DB_TARGET=development`. |

## Evidências de execução

- `npm.cmd test` em 30/11/2026 com Vitest 5.1.2. Dois arquivos passaram, com **12 de 12 casos** aprovados, sendo nove de integração em `testing` e três unitários de configuração.
- A primeira execução de integração passou seis casos e falhou em três asserções do formato dos metadados do adaptador Prisma. As asserções foram ajustadas para verificar o SQLSTATE observado, e os três casos passaram na execução final.
- A consulta de catálogo confirmou a migração concluída, as quatro tabelas e as restrições verificadas em development e testing. O seed registrou dez inserções por ambiente na primeira execução e zero na segunda.
- O driver `pg` emitiu um aviso de depreciação sobre queries na conexão durante a suíte. A execução final terminou com código zero.

## Tarefa 03 — Cadastro, login e sessão

| ID | Tipo | Requisitos | Resultado esperado |
|---|---|---|---|
| AUTH-I01 | Integração | RF01, RN07, RN08, RNF03 | Cadastro válido com e-mail normalizado, senha protegida por bcrypt e resposta sem senha ou hash. |
| AUTH-I02 | Integração | RF01, RN07 | Duplicidade após normalização resulta no erro de e-mail em uso. |
| AUTH-I03 | Integração | RF02, RNF03 | Credenciais válidas identificam o usuário sem expor o hash. |
| AUTH-I04–I05 | Integração | RF02, RNF03 | Senha incorreta e usuário inexistente produzem o mesmo resultado de falha. |
| AUTH-U01–U05 | Unidade | RF01, RN08, RNF03 | Zod rejeita e-mail inválido, senha curta, confirmação divergente, senha acima do limite do bcrypt e nome em branco. |
| AUTH-U06 | Unidade | RNF03 | Escrita exige origem exata. Origem ausente ou externa é rejeitada. |
| AUTH-U07–U08 | Unidade | RF02, RNF03 | O limitador bloqueia por e-mail e por IP, separadamente, e libera após a janela. |
| AUTH-U09–U11 | Unidade | RF02, RNF04 | Sessão ausente ou sem ID não concede acesso. O servidor retorna o ID de uma sessão válida. |

Os testes unitários de sessão substituem Auth.js por um retorno controlado. Os testes de integração usam PostgreSQL `testing`, com dados fictícios e rollback, e exercitam os serviços de cadastro e credenciais.

### Resultados executados

- `npm.cmd test` em 30/11/2026 com Vitest 5.1.2, cinco arquivos aprovados, **28 testes aprovados e zero reprovados**. Os 12 casos anteriores foram preservados. Os 16 novos casos da tabela passaram, cinco de integração e 11 unitários.
- Sete verificações HTTP complementares passaram no build local com as conexões de banco desabilitadas. Foram verificados os formulários públicos, o redirecionamento anônimo, o 403 por origem externa, o 422 de validação, o 401 de escrita sem sessão, a sessão e a saudação com JWT sintético assinado e o logout com CSRF, limpeza de cookie e redirecionamento. O JWT foi criado apenas para esta verificação. A emissão real após o envio dos formulários e o comportamento visual permanecem para o roteiro manual.
- Na primeira rodada HTTP, a asserção do texto da página falhou por codificação do terminal. Depois, o logout limpava o cookie, mas redirecionava à raiz. O redirecionamento passou a usar a origem canônica e o reteste passou.
- Permaneceu o aviso de depreciação do driver `pg` observado na Tarefa 02.

### Verificação de estabilidade dos testes de integração

O desenvolvedor informou uma execução com 27 aprovados e um reprovado. O caso AUTH-I01 falhou após 2.053 ms ao abrir a transação, com a mensagem `Unable to start a transaction in the given time`. O Prisma aplicava o `maxWait` padrão de 2 s para adquirir a transação. O limite de 15 s configurado era para executá-la depois da abertura.

Em `testing`, uma sondagem sem escrita mediu 1.631 ms na primeira consulta em um pool novo, 50 ms na consulta seguinte e 102 ms para abrir a transação após a consulta inicial. O resultado mostra o custo do primeiro acesso. O estado de suspensão do Neon no momento da falha humana não pôde ser confirmado.

As suítes de integração agora executam em série. Cada arquivo faz `SELECT 1` antes dos casos, reutiliza seu cliente e encerra o pool ao terminar. As transações têm até 10 s para iniciar e mantêm 15 s de execução. O limite do Vitest para o caso de integração é de 30 s. As asserções, o rollback dos dados fictícios e os 28 casos foram preservados, sem retries.

| Execução consecutiva de `npm.cmd test` | Aprovados | Reprovados | Duração |
|---|---:|---:|---:|
| 1 | 28 | 0 | 11,85 s |
| 2 | 28 | 0 | 11,60 s |
| 3 | 28 | 0 | 9,94 s |

O `DeprecationWarning` apareceu nas três execuções mesmo com os arquivos de integração em série. A pilha de `--trace-deprecation` mostra `PgTransaction.queryRaw` e `PgTransaction.performIO` de `@prisma/adapter-pg` 7.10.1 chamando `Client.query` de `pg` 8.23.1 quando a conexão já tinha trabalho enfileirado. O aviso permaneceu visível. Nenhuma dependência foi alterada.

### Validação manual no navegador

O desenvolvedor humano informou a aprovação dos **12 de 12 itens do checklist manual**. A validação contemplou as telas de login e cadastro, a validação dos campos, o cadastro válido, o dashboard autenticado, o logout, a proteção de rotas, a rejeição de senha incorreta, o login válido, a rejeição de e-mail duplicado e a responsividade a 320 px.

O **teste manual de bloqueio por tentativas consecutivas de login** ficou fora dos 12 itens aprovados na Tarefa 03. Os testes unitários do limitador (AUTH-U07 e AUTH-U08) já haviam passado. O desenvolvedor relatou a aprovação manual do bloqueio e da liberação após 15 minutos na Tarefa 07.

#### Roteiro de referência

1. No navegador, abra `/dashboard` sem sessão e confira o redirecionamento a `/login`.
2. Acesse `/cadastro` por teclado. Em largura de 320 px, confira leitura dos rótulos, foco visível, ausência de rolagem horizontal e aviso de privacidade.
3. Envie uma senha curta e uma confirmação divergente. Confira as mensagens. Cadastre um usuário fictício em um ambiente autorizado e confira o indicador de envio, a autenticação automática e a saudação no Início.
4. Saia. Confirme o retorno ao login e tente reabrir `/dashboard`. Entre novamente com e-mail em maiúsculas e senha correta.
5. Confira a mensagem genérica com senha errada e com um e-mail inexistente. Tente cadastrar o primeiro e-mail novamente e verifique o erro de duplicidade.
6. Em um login fictício dedicado, envie seis tentativas em menos de 15 minutos. Confira que a sexta falha mesmo com a senha correta e que o acesso volta após o fim da janela.

## Tarefa 04 — Lançamentos e navegação

| ID | Tipo | Requisitos | Resultado esperado |
|---|---|---|---|
| FIN-U01–U04 | Unidade | RF03, RF04, RN01, RNF05, RNF06 | Valores em pt-BR convertem para centavos inteiros dentro do limite do banco. Zero, negativos, notação imprópria e precisão inválida são rejeitados. |
| FIN-U03, FIN-U05 | Unidade | RF03, RF04, RN02 | O dia segue `America/Sao_Paulo`. Datas futuras, inexistentes e do ano zero são rejeitadas. |
| FIN-U06 | Unidade | RF07 | Mês e página válidos são aceitos. Filtros malformados são rejeitados. |
| FIN-U07–U09 | Unidade dos handlers | RF03–RF07, RNF03, RNF04 | As cinco operações recusam requisições sem sessão, a escrita recusa origem externa e a identidade vem da sessão. Respostas protegidas são marcadas como não armazenáveis. |
| FIN-I01–I02 | Integração | RF03, RF04, RF06, RN03 | Receita e despesa válidas são persistidas. Categoria incompatível é rejeitada. |
| FIN-I03 | Integração | RF05, RF07 | Editar e excluir um registro próprio atualiza os totais da lista. |
| FIN-I04 | Integração | RF07 | Ordena por data, filtra por mês, tipo e categoria e mantém o total nas duas páginas do cenário. |
| FIN-I05 | Integração | RF05–RF07, RN10 | Consulta e alterações são isoladas por titular. Categoria privada de outro titular é rejeitada no cadastro e no filtro. |
| FIN-I06 | Integração | RF05, ADR de implementação | Edição e exclusão de lançamento vinculado são rejeitadas com 409. |

### Resultados executados

- Em 01/12/2026, `npm.cmd test` executou oito arquivos e aprovou 60 de 60 testes, em 17,86 s. Os 28 casos anteriores foram preservados. Passaram 26 novos casos unitários e seis de integração em testing. O aviso de depreciação do `pg` permaneceu.
- No build local, um teste HTTP com conexões aos bancos desabilitadas conferiu o redirecionamento das quatro páginas sem sessão, os cinco retornos 401 da API e a renderização da navegação nas quatro páginas com JWT sintético.

### Validação manual no navegador

O desenvolvedor humano informou a aprovação dos **15 de 15 itens do checklist manual**, incluindo cadastro de receitas e despesas, categorias, validação de valores e datas, edição, exclusão, filtros, totalização, navegação, responsividade a 320 px e persistência dos dados.

Foram registrados cinco lançamentos fictícios em `development`, totalizando R$ 2.350,00 em receitas e R$ 630,00 em despesas, com saldo esperado de R$ 1.720,00.

O teste manual de paginação com mais de 20 registros ficou fora dos itens aprovados na Tarefa 04. O teste automatizado FIN-I04 já havia passado. O desenvolvedor relatou a aprovação manual da paginação na Tarefa 07.

#### Roteiro de referência

1. Entre e percorra Início, Lançamentos, Contas e Meu MEI pelo menu lateral. Repita a 320 px pela navegação inferior e use Sair.
2. Pelo Início, crie uma receita e uma despesa com valor no formato brasileiro. Confira a data inicial, as categorias por tipo, os sinais e os totais da lista.
3. Tente salvar valor zero, três casas decimais e data futura. Edite um lançamento e confira os campos preenchidos e os totais após salvar.
4. Abra a exclusão, cancele e confirme novamente em um registro fictício. Confira a mensagem e o recálculo.
5. Altere mês, tipo e categoria, incluindo um filtro vazio. Se houver mais de 20 registros no ambiente de validação, troque de página e confira que os totais representam todo o filtro.

## Tarefa 05 — Contas e baixa automática

| ID | Tipo | Requisitos | Resultado esperado |
|---|---|---|---|
| CTA-U01–U03 | Unidade | RF08, RN01, RN03, ADR-05 | Zod exige os campos, rejeita centavos inválidos e datas inexistentes, aceita vencimentos passados e futuros e distingue receita de despesa. |
| CTA-U04–U06 | Unidade de API | RF08, RF09, RNF03, RNF04 | As três operações sem sessão retornam 401 sem acessar o banco. Escrita de origem externa é bloqueada. A criação da baixa retorna 201 e a repetição retorna 200. |
| CTA-I01–I02 | Integração | RF08, RN01, RN03, ADR-05 | Cria contas abertas dos dois tipos, sem lançamento nem efeito nos totais realizados. Rejeita categorias incompatíveis e privadas. |
| CTA-I03 | Integração | RF08, RF09, RN10 | Lista por tipo e vencimento, soma apenas abertas e impede baixa de conta alheia. |
| CTA-I04 | Integração | RF09, RN09, RF05 | Cria despesa ou receita conforme o tipo da conta, preserva dados e vínculo, atualiza totais, retorna o mesmo resultado em repetição e bloqueia edição e exclusão direta. |
| CTA-I05 | Integração | RF09, RN09 | Duas transações com PIDs distintos concorrem pela mesma linha. O PostgreSQL confirma a espera por bloqueio. Uma baixa é criada, a outra recupera o mesmo lançamento. |
| CTA-I06 | Integração | RF09, RN09 | Uma violação real da unicidade ao gravar o lançamento reverte a atualização da conta e preserva o registro anterior. |
| CTA-I07 | Integração | RF09, RN09 | A baixa usa o dia corrente em São Paulo para a conta e para o lançamento. |

### Resultados executados

- `npm.cmd test` em 01/12/2026 aprovou **85 de 85 testes** em dez arquivos, com zero reprovações, em 27,96 s. Os 60 casos anteriores foram preservados. Passaram 16 novos casos unitários e nove de integração.
- Em CTA-I05, as duas transações usaram PIDs distintos. A primeira só confirmou após observar a segunda bloqueada por ela no PostgreSQL. O retorno da segunda apontou para o mesmo lançamento e a contagem final do vínculo foi um.
- Em CTA-I06, o PostgreSQL rejeitou a inserção duplicada. A conta permaneceu aberta, sem data de baixa, depois da reversão. Os casos com dados confirmados concluíram a limpeza por titular fictício em testing.
- O aviso de depreciação do driver `pg` permaneceu. Lint, tipagem e build passaram.

### Validação manual no navegador

O desenvolvedor humano informou a aprovação dos **16 de 16 itens do checklist manual**. Em `development`, cadastrou e baixou duas contas fictícias: uma conta de energia de R$ 200,00 a pagar e uma venda a prazo de R$ 700,00 a receber.

Após as baixas, confirmou R$ 3.050,00 em receitas realizadas, R$ 830,00 em despesas realizadas, saldo esperado de R$ 2.220,00, sete lançamentos financeiros e total em aberto zerado. Também confirmou os status e as datas das baixas e o bloqueio de edição e exclusão direta dos lançamentos vinculados.

#### Roteiro de referência

1. Entre e abra **Contas** em tela larga e a 320 px. Alterne as abas e confira ordenação, campos, status e total em aberto.
2. Cadastre uma conta a pagar e uma a receber, com categorias compatíveis e vencimentos em datas distintas. Tente enviar valor zero, descrição vazia e categoria ausente.
3. Confira em **Lançamentos** que o cadastro das contas não alterou os totais. Abra uma confirmação de baixa e cancele.
4. Confirme a baixa de cada conta. Verifique os estados, as datas, o total em aberto e os lançamentos gerados com os sinais corretos.
5. Em **Lançamentos**, confira valor, categoria, total e vínculo gerado. Verifique que a edição e a exclusão direta não estão disponíveis.

## Tarefa 06 — Dashboard e Meu MEI

| ID | Tipo | Requisitos | Resultado esperado |
|---|---|---|---|
| RES-U01–U02 | Unidade | RF10, RN04, RNF06 | Obtém saldo positivo, negativo e zero e encerra o mês e o ano antes do primeiro dia do período seguinte. |
| RES-U03–U04 | Unidade | RF11, RN05, RN06 | Com limite de R$ 81.000,00, classifica R$ 64.799,99 como normal, R$ 64.800,00 e R$ 80.999,99 como atenção, R$ 81.000,00 e R$ 81.000,01 como crítico. Mantém percentual acima de 100% e saldo de limite com piso zero. |
| RES-U05 | Unidade | RF11, RN05 | Valida a configuração por ano e preserva o faturamento quando o ano está sem limite. |
| RES-U06–U07 | Unidade dos handlers | RF10, RF11, RNF03, RNF04 | Rejeita acesso sem sessão com 401 e parâmetros inválidos com 422 antes da consulta. |
| RES-I01–I02 | Integração | RF10, RF11, RN04, RN05 | Soma por mês e ano na virada de dezembro para janeiro, preserva o estado vazio e exclui despesas e receitas de outros anos do faturamento. |
| RES-I03 | Integração | RF08–RF11, RN04, RN05, RN09 | Mostra contas abertas em resumo separado e inclui lançamentos gerados por baixa uma vez. |
| RES-I04 | Integração | RF10, RF11, RN10 | Isola os saldos, faturamentos e contas de usuários distintos. |
| RES-I05 | Integração | RF03, RF05, RF10, RF11 | Criação, edição e exclusão mudam os próximos resumos consultados. |

### Resultados executados

- Em 01/12/2026, a execução final de `npm.cmd test` aprovou **105 de 105 testes** em 12 arquivos, com zero reprovações, em 32,15 s. Foram preservados os 85 casos anteriores e acrescentados 15 unitários e cinco de integração. O aviso de depreciação de `pg` permaneceu.
- Nas integrações, apenas `testing` recebeu dados fictícios, com aquecimento, arquivos em série e rollback. As fronteiras do limite foram testadas em unidade, sem alterar lançamentos de `development`.
- O build local passou em oito verificações HTTP com conexões de banco desabilitadas, incluindo redirecionamentos anônimos, respostas 401, renderização das páginas com sessão sintética e rejeição de mês e ano inválidos com 422.

### Validação humana no navegador

O desenvolvedor humano marcou os **16 itens do checklist como concluídos**. O resultado do checklist abrange a validação manual da Tarefa 06. As evidências individuais descritas pelo desenvolvedor estão registradas abaixo.

| Requisito | Cenário demonstrado pelos prints, conforme relato do desenvolvedor |
|---|---|
| RF10 | Dashboard com receitas, despesas e saldo calculados corretamente. |
| RF10 e RF11 | Valores consistentes entre o dashboard e Meu MEI. |
| RF11 | Faturamento de R$ 67.849,99 em situação de atenção. |
| RF11 | Faturamento de R$ 97.849,99 em situação crítica, com valor restante zerado. |
| RF11 | Consulta de 2025 com faturamento zerado e mensagem de limite não configurado. |
| RF11 | Aviso sobre as limitações fiscais do acompanhamento gerencial. |

**Melhoria visual identificada nessa validação** — O ajuste para duas casas decimais foi implementado na Tarefa 07. Os casos automatizados usam indicadores de comparação quando o arredondamento coincide com um marco. O desenvolvedor relatou a aprovação manual da formatação e dos valores de fronteira na Tarefa 07.

### Matriz de rastreabilidade do MVP

| RF | Implementação | Cobertura automatizada | Validação humana registrada | Smoke do ambiente publicado |
|---|---|---|---|---|
| RF01 | Cadastro | AUTH-I01–I02, AUTH-U01–U05 | Aprovada na Tarefa 03. | PROD-01 · Cadastro aprovado. |
| RF02 | Login, logout e sessão | AUTH-I03–I05, AUTH-U06–U13 e verificações HTTP da Tarefa 03 | Fluxo aprovado na Tarefa 03. Na Tarefa 07, o desenvolvedor relatou aprovação do bloqueio, da liberação após 15 minutos e da proteção das rotas. | PROD-02–05 · Sessão, logout, novo login e bloqueio aprovados. |
| RF03 | Receitas | FIN-U01–U05, FIN-I01 | Aprovada na Tarefa 04. | PROD-06 · Cadastro de receita aprovado. |
| RF04 | Despesas | FIN-U01–U05, FIN-I02 | Aprovada na Tarefa 04. | PROD-07 · Cadastro de despesa aprovado. |
| RF05 | Editar e excluir lançamentos | FIN-I03, FIN-I05–I06, CTA-I04 | Aprovada na Tarefa 04, com proteção de vinculados confirmada na Tarefa 05. Na Tarefa 07, o desenvolvedor relatou atualização correta após alterações. | PROD-09–10, PROD-18 · Edição, exclusão e proteção de vinculados aprovadas. |
| RF06 | Categorias padrão | BD-09, FIN-I02 e FIN-I05 | Aprovada na Tarefa 04. | PROD-08 · Seleção de categorias aprovada. |
| RF07 | Listar, filtrar e paginar lançamentos | FIN-U06, FIN-I04–I05. FIN-I04 cobre 21 registros paginados, ordem e totais iguais nas duas páginas. | Lista, filtros e totais aprovados na Tarefa 04. Na Tarefa 07, o desenvolvedor relatou aprovação da paginação acima de 20 e da atualização ao alternar filtros. | PROD-11–12 · Filtros e persistência aprovados. Paginação acima de 20 coberta nas evidências anteriores. |
| RF08 | Cadastrar e listar contas | CTA-U01–U05, CTA-I01–I03 | Aprovada na Tarefa 05. | PROD-13–14 · Cadastro dos dois tipos aprovado. |
| RF09 | Dar baixa em contas | CTA-U06, CTA-I04–I07 | Aprovada na Tarefa 05. Na Tarefa 07, o desenvolvedor relatou aprovação da integração com lançamentos e dashboard. | PROD-15–18 · Baixas, geração e proteção de vinculados aprovadas. |
| RF10 | Dashboard e saldo mensal | RES-U01–U02, RES-U06–U07, RES-I01 e RES-I03–I05, QA-U01 | Checklist concluído na Tarefa 06. Prints demonstram totais e consistência com Meu MEI. Na Tarefa 07, o desenvolvedor relatou aprovação da integração com baixas e da formatação do percentual. | PROD-19–20 · Totais e atualização após baixa aprovados. |
| RF11 | Faturamento e limite anual | RES-U02–U07, RES-I02–I05, QA-U01 | Checklist concluído na Tarefa 06. Prints demonstram atenção, situação crítica, restante zerado, consulta de ano sem limite e aviso gerencial. Na Tarefa 07, o desenvolvedor relatou aprovação da formatação e dos valores de fronteira. | PROD-21–23 · Faturamento e alertas de 80% e 100% aprovados. |

### Roteiro manual de referência

1. Entre com a conta usada na validação da Tarefa 05 e selecione o mês correspondente aos sete lançamentos. Compare com os valores informados pelo desenvolvedor: R$ 3.050,00 em receitas, R$ 830,00 em despesas e saldo esperado de R$ 2.220,00.
2. Selecione um mês sem lançamentos. Confira o estado vazio e compare o saldo de outro período com a lista. Em ambiente de teste isolado com saldo negativo, confira a sinalização em texto e cor.
3. Em um ambiente de validação autorizado, confira o resumo de contas em aberto e se a baixa desaparece da lista de próximas contas e entra nos totais ao retornar ao Início.
4. Em **Meu MEI**, confira o ano corrente, a marca de 80%, o valor restante e a mensagem gerencial. Consulte um ano sem configuração para confirmar que o limite de 2026 não se propaga.
5. Em um ambiente de teste isolado, valide os cinco casos de fronteira de RES-U03 e confirme que a barra para em 100% com percentual textual acima de 100%. Confira telas e navegação em largura de 320 px e no desktop.

## Tarefa 07 — Qualidade, regressões e CI

| ID | Requisito | Resultado esperado |
|---|---|---|
| QA-U01 | RF10, RF11, RN06 | Exibe duas casas decimais nos cartões, com `< 80,00%` e `< 100,00%` logo antes dos marcos, percentual exato nos limiares e `> 100,00%` quando o excesso seria arredondado ao marco. Cobre ainda zero e R$ 97.849,99. |
| AUTH-U12–U13 | RF02, RNF03 | Ignora cabeçalhos de IP sem proxy confiável, usa o cabeçalho da plataforma conhecida e testa o bloqueio por IP até o instante de expiração. |
| CFG-04–CFG-06 | Isolamento de ambientes | Aceita pares locais efêmeros apenas no modo CI explícito. Rejeita Neon, par ausente, endereço compartilhado, banco divergente e redirecionamento por parâmetros. |
| CFG-07 | Isolamento da manutenção | Exige ambiente explícito de produção para release e rejeita coincidência com endpoint local ou contexto CI. O teste usa URLs fictícias, sem conexão. |

### Resultados executados

| Execução consecutiva | Aprovados | Reprovados | Duração |
|---|---:|---:|---:|
| 1 | 118 | 0 | 33,14 s |
| 2 | 118 | 0 | 31,89 s |
| 3 | 118 | 0 | 31,30 s |

Foram preservados os 105 casos anteriores e acrescentados 13 unitários. O total é de 84 unitários e 34 de integração. As integrações usaram exclusivamente Neon `testing`. Uma execução separada do projeto unitário com as variáveis de contexto da CI simuladas aprovou 84 de 84.

Lint, tipagem, build com geração do Prisma Client e credenciais ausentes, validação Prisma e conferência local do YAML passaram. A simulação de `npm ci` verificou o lockfile sem reinstalar pacotes. O config de release foi validado com URLs fictícias, sem conexão. A auditoria reportou zero vulnerabilidades conhecidas e a inspeção de 115 arquivos não encontrou correspondências com os valores sensíveis comparados.

O caso isolado BD-02 passou e reproduziu o aviso de `pg` na leitura das três relações dentro da transação. A primeira execução remota foi registrada na Tarefa 08.

### Validação humana relatada

O desenvolvedor humano informou a aprovação dos **oito itens do checklist da Tarefa 07** no navegador:

1. Formatação do percentual de faturamento e tratamento dos valores de fronteira.
2. Paginação com mais de 20 lançamentos.
3. Bloqueio de tentativas consecutivas de login.
4. Liberação do login após 15 minutos.
5. Atualização dos dados após alterações e alternância de filtros.
6. Integração entre baixas, lançamentos e dashboard.
7. Responsividade a 320 px.
8. Proteção das rotas autenticadas.

O relato registra validação pelo desenvolvedor. Testes de usabilidade com MEIs reais seguem sem execução confirmada.

### Roteiro de referência

1. Em ambiente autorizado, repita cadastro, login e logout, confira redirecionamento sem sessão e teste o bloqueio por tentativas e a liberação após a janela de 15 minutos.
2. Com mais de 20 lançamentos fictícios, confira a ordem, a troca de páginas e os totais do filtro inteiro.
3. Confira criação, edição e exclusão de lançamentos, cadastro e baixa das contas e atualização dos resumos. Use o ambiente de validação separado da produção.
4. Confira as duas telas com percentual de duas casas, os casos `< 80,00%`, `< 100,00%`, `100,00%` e `> 100,00%`, além do valor restante zerado. Repita a conferência a 320 px e por teclado.
5. A confirmação do workflow remoto é registrada separadamente da validação local do YAML.

## Tarefa 08 — Preparação para publicação

| Etapa | Estado |
|---|---|
| Preparação | Revisão documental concluída. A base candidata é `develop` em `e534756`, após integração do PR #8. |
| CI remota | Execução nº 1 de `ci.yml`, evento PR #8, concluída com sucesso. O GitHub confirma o estado do job e das etapas. A evidência visual relatada pelo desenvolvedor registra 1 min 16 s, 84 unitários em oito arquivos, 34 integrações em cinco arquivos e 118 aprovados, zero reprovados. |
| CI pós-merge | Execução nº 2 de `ci.yml`, evento `push` em `develop`, no commit `e534756`. O GitHub confirmou sucesso de todas as etapas, incluindo migração e seed efêmeros, testes e build. |
| Configuração do banco de produção | Executada manualmente pelo desenvolvedor em 02/12/2026, no commit `3b08601`. Resultados registrados abaixo. |
| Publicação na Vercel | Concluída por Otávio, conforme relato do desenvolvedor. [Aplicação oficial](https://caixafacil-mei.vercel.app) |
| Validação do ambiente publicado | Checklist funcional da Tarefa 11 concluído. O desenvolvedor relatou 25 aprovações e zero reprovações. |

[Execução nº 1 no PR #8](https://github.com/otaviocsr/caixafacil-mei/actions/runs/46742317938) · [Execução nº 2 pós-merge](https://github.com/otaviocsr/caixafacil-mei/actions/runs/46770310997)

### Validação humana do banco de produção

Em 02/12/2026, o desenvolvedor usou um `git worktree` isolado no commit `3b08601`, instalou as dependências e gerou o Prisma Client. Na branch `production` do Neon, aplicou a migração `20261130000000_initial` e confirmou que `prisma migrate status` retornou `Database schema is up to date!`.

| Verificação | Resultado confirmado pelo desenvolvedor |
|---|---|
| Tabelas criadas | Cinco, incluindo `_prisma_migrations`. |
| Histórico de migrações | Um registro em `_prisma_migrations`. |
| Seed | Dez categorias padrão, três de receita e sete de despesa. Todas com `padrao = TRUE` e `usuarioId = NULL`. |
| Dados iniciais | `Usuario`, `Conta` e `Lancamento` vazias no momento da conferência. |
| Evidências e encerramento | Evidências visuais conferidas pelo desenvolvedor com auxílio do ChatGPT. Variáveis temporárias de produção removidas do terminal. |

### Roteiro e evidência inicial após publicação

No primeiro smoke test relatado, a validação de origem falhou até o ajuste de `AUTH_URL` e o novo deployment. O cadastro passou após a revisão da configuração da conexão com o banco de produção. `DATABASE_URL` incorreta foi a hipótese principal durante o diagnóstico, pois a credencial correta ainda não havia sido disponibilizada ao responsável pela Vercel. A exceção original não foi confirmada nos logs.

Na validação inicial, a evidência visual relatada demonstrou o acesso autenticado ao dashboard com saldo, receitas, despesas e faturamento zerados. O roteiro abaixo foi usado como referência. Os resultados finais relatados estão na Tarefa 11.

Use dados fictícios e sessões independentes nos casos restantes. Registre o SHA, os casos executados e os resultados sanitizados. A suíte de integração fica em `testing` ou na CI efêmera. Os testes de usabilidade com MEIs seguem sem execução confirmada.

| ID | Cenário | Resultado esperado |
|---|---|---|
| DEP-01 | Abrir a URL canônica em HTTPS | Certificado válido e tela de login disponível. |
| DEP-02 | Cadastrar usuário fictício, autenticar, sair e visitar uma rota interna sem sessão | A sessão inicia, termina no logout e o acesso anônimo é redirecionado. |
| DEP-03 | Criar, editar, filtrar e excluir receitas e despesas avulsas | Categorias padrão aparecem, valores e lista refletem as alterações e a exclusão exige confirmação. |
| DEP-04 | Cadastrar uma conta a pagar e outra a receber | Categoria compatível, status aberto e ausência de efeito nos totais realizados. |
| DEP-05 | Baixar as duas contas | Uma despesa e uma receita são geradas. O total em aberto diminui e as alterações diretas de vinculados são bloqueadas. |
| DEP-06 | Conferir dashboard e Meu MEI | Totais concordam com os lançamentos fictícios realizados. O limite e a situação correspondem ao ano consultado. |
| DEP-07 | Atualizar a página e trocar filtros | Os registros persistem e os totais permanecem coerentes. |
| DEP-08 | Entrar como outro usuário fictício em sessão separada | O segundo usuário não vê valores, contas ou lançamentos do primeiro. |
| DEP-09 | Repetir a navegação no desktop e a 320 px | Menus, formulários, tabelas e avisos permanecem utilizáveis. |

## Tarefa 11 — Validação funcional em produção

O desenvolvedor humano executou as verificações na versão 1.0.0 publicada na Vercel. Foram **25 aprovadas, zero reprovadas e nenhuma pendência neste checklist**. A execução pós-merge nº 6 do GitHub Actions é evidência separada, com 118 testes automatizados (84 unitários e 34 de integração em PostgreSQL efêmero). [Aplicação oficial](https://caixafacil-mei.vercel.app/) · [CI pós-merge](https://github.com/otaviocsr/caixafacil-mei/actions/runs/47015966987)

| ID | Grupo | Verificação manual em produção | Resultado relatado |
|---|---|---|---|
| PROD-01 | Autenticação | Cadastro de usuário | Aprovada |
| PROD-02 | Autenticação | Acesso autenticado ao dashboard | Aprovada |
| PROD-03 | Autenticação | Logout | Aprovada |
| PROD-04 | Autenticação | Login novamente | Aprovada |
| PROD-05 | Autenticação | Bloqueio do dashboard sem autenticação | Aprovada |
| PROD-06 | Lançamentos financeiros | Cadastro de receita | Aprovada |
| PROD-07 | Lançamentos financeiros | Cadastro de despesa | Aprovada |
| PROD-08 | Lançamentos financeiros | Seleção de categorias | Aprovada |
| PROD-09 | Lançamentos financeiros | Edição de lançamento | Aprovada |
| PROD-10 | Lançamentos financeiros | Exclusão de lançamento | Aprovada |
| PROD-11 | Lançamentos financeiros | Filtros de lançamentos | Aprovada |
| PROD-12 | Lançamentos financeiros | Persistência após atualizar a página | Aprovada |
| PROD-13 | Contas a pagar e receber | Cadastro de conta a pagar | Aprovada |
| PROD-14 | Contas a pagar e receber | Cadastro de conta a receber | Aprovada |
| PROD-15 | Contas a pagar e receber | Baixa de conta a pagar | Aprovada |
| PROD-16 | Contas a pagar e receber | Baixa de conta a receber | Aprovada |
| PROD-17 | Contas a pagar e receber | Geração automática dos lançamentos | Aprovada |
| PROD-18 | Contas a pagar e receber | Proteção dos lançamentos vinculados | Aprovada |
| PROD-19 | Dashboard e Meu MEI | Cálculo de receitas, despesas e saldo | Aprovada |
| PROD-20 | Dashboard e Meu MEI | Atualização dos indicadores após baixa | Aprovada |
| PROD-21 | Dashboard e Meu MEI | Faturamento anual acumulado | Aprovada |
| PROD-22 | Dashboard e Meu MEI | Alerta de atenção em 80% | Aprovada |
| PROD-23 | Dashboard e Meu MEI | Alerta de situação crítica em 100% | Aprovada |
| PROD-24 | Validação complementar | Navegação pelo celular | Aprovada |
| PROD-25 | Validação complementar | Isolamento dos dados entre dois usuários | Aprovada |

O relato confirma navegação pelo celular. A largura exata em produção e a paginação com mais de 20 registros ficaram fora deste checklist. As evidências anteriores de 320 px e paginação na Tarefa 07 são preservadas. Testes de usabilidade com MEIs reais seguem sem execução confirmada.
