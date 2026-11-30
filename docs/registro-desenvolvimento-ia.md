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
