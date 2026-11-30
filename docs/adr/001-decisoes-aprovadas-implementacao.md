# ADR 001 — Decisões aprovadas para a implementação

**Estado** — Aprovado pelo responsável do projeto no início da implementação.

## Contexto

A análise das Fases 1 e 2 identificou ajustes no cadastro e na baixa de contas, no parâmetro anual e no ambiente de entrega. Este ADR registra as decisões humanas para orientar as próximas tarefas.

## Decisões

- A categoria é obrigatória ao cadastrar uma conta, conforme a ADR-05 da Fase 2, e deve ser compatível com o lançamento que a baixa produzirá.
- A baixa cria o lançamento e atualiza a conta na mesma transação. A operação deve ser idempotente inclusive diante de requisições simultâneas. O vínculo com a conta permanece único no banco.
- Lançamentos gerados por baixa ficam protegidos contra edição ou exclusão direta nesta versão.
- PostgreSQL substitui SQLite no desenvolvimento. Desenvolvimento, testes e produção usam configurações e bancos separados.
- O limite anual é configurável por ano. O valor documentado para 2026 é R$ 81.000,00, equivalente a 8.100.000 centavos. Outros anos exigem configuração aprovada.
- O deployment e os testes automatizados são obrigatórios. RF01 a RF11 e PB01 a PB13 têm prioridade. PB14 a PB16 permanecem opcionais.
- As interfaces seguem os protótipos da Fase 2.

## Consequências

As próximas tarefas devem validar concorrência e rollback da baixa, proteger os lançamentos vinculados também no servidor e executar testes de integração em banco exclusivo. A entrega deve incluir uma implantação verificada. A Tarefa 01 prepara a estrutura e a configuração para essas atividades.
