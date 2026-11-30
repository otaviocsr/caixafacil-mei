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
