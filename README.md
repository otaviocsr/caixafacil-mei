# caixafacil-mei

Aplicação web de controle financeiro para microempreendedores individuais.

## Desenvolvimento local

Use Node.js 24 e npm 11. Na raiz, instale as dependências e gere o cliente Prisma.

```powershell
npm.cmd ci
npm.cmd exec -- prisma generate
npm.cmd run dev
```

A aplicação abre em `http://localhost:3000`. A página provisória funciona sem conexão com o banco.

## PostgreSQL no Neon

O projeto usa Neon na região de São Paulo, com as branches `development`, `testing` e `production`. Preencha o `.env` local com base no `.env.example`. Antes de qualquer acesso, confira no painel do Neon a branch de cada URL e a correspondência entre os pares.

| Variável local | Uso |
|---|---|
| `DATABASE_URL` | Conexão da aplicação ou seed em `development`. Pode usar pooler. |
| `DIRECT_URL` | Conexão direta para migrações de `development`. |
| `TEST_DATABASE_URL` | Conexão de integração e seed em `testing`. Pode usar pooler. |
| `TEST_DIRECT_URL` | Conexão direta para migrações de `testing`. |

A configuração local exige pares coerentes e endpoints Neon distintos. Os testes falham se a configuração de `testing` estiver ausente ou se o endpoint coincidir com `development`. A configuração de produção pertence ao ambiente de implantação.

```powershell
npm.cmd run db:check
$env:DB_TARGET = 'development'
npm.cmd run db:migrate
npm.cmd run db:seed
$env:DB_TARGET = 'testing'
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd test
Remove-Item Env:DB_TARGET
```

O script de migração usa `prisma migrate deploy` e o histórico versionado, sem shadow database. O seed pode ser repetido. Use `npm.cmd run db:check -- --migration` para conferir tabelas, restrições e a migração inicial nos dois ambientes. O plano de testes e as evidências estão em [TestCasePlan.md](TestCasePlan.md).

### Convenções de persistência

- Dinheiro é armazenado em centavos inteiros positivos. Datas civis usam PostgreSQL `DATE`. Os serviços devem calcular o dia civil e os limites de mês e ano em `America/Sao_Paulo`, e transportar o dia ao Prisma como meia-noite UTC. Metadados de auditoria usam `TIMESTAMPTZ`.
- O banco rejeita e-mails fora da forma normalizada. O cadastro deverá validar o formato e normalizar com remoção de espaços externos e letras minúsculas antes de consultar ou gravar.
- Categorias padrão são compartilhadas. Categorias próprias, contas e lançamentos têm titular. O banco impede referências incompatíveis ou cruzadas. A API e os repositórios ainda devem filtrar leituras e alterações pelo ID da sessão.
- A proteção de lançamentos gerados por baixa, a transação de baixa e seu tratamento idempotente sob concorrência, a validação de data futura e o limite configurável por ano entram nos futuros serviços. A restrição única do vínculo já está no banco.

## Verificações locais

```powershell
npm.cmd exec -- prisma validate
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npm.cmd audit
```
