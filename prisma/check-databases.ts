import { Client } from "pg";
import { checkedDatabaseUrls } from "../src/lib/database-env.ts";

const constraints = [
  "Usuario_email_normalizado", "Usuario_email_key", "Usuario_nome_check",
  "Categoria_tipo_check", "Categoria_titular_check", "Categoria_nome_check",
  "Categoria_nome_tipo_usuarioId_key", "Categoria_usuarioId_fkey", "Categoria_classificacao_imutavel",
  "Categoria_padrao_nome_tipo_key", "Conta_valor_check", "Conta_tipo_check", "Conta_status_check",
  "Conta_descricao_check", "Conta_categoriaId_fkey", "Conta_usuarioId_fkey", "Conta_usuarioId_status_vencimento_idx",
  "Lancamento_tipo_check", "Lancamento_valor_check", "Lancamento_contaId_key",
  "Lancamento_usuarioId_data_idx", "Lancamento_usuarioId_tipo_data_idx",
  "Lancamento_categoriaId_fkey", "Lancamento_usuarioId_fkey",
  "Lancamento_contaId_usuarioId_fkey", "Conta_categoria_consistente", "Lancamento_categoria_consistente",
];

async function check() {
  const verifyMigration = process.argv.includes("--migration");
  for (const [target, pair] of Object.entries(checkedDatabaseUrls())) {
    for (const [kind, url] of Object.entries(pair)) {
      const client = new Client({ connectionString: url.href, connectionTimeoutMillis: 10000 });
      try {
        await client.connect();
        const { rows: [result] } = await client.query<{ database: string }>("SELECT current_database() AS database");
        if (result.database !== url.pathname.slice(1)) throw new Error("DB_IDENTITY");
        if (verifyMigration && kind === "direct") {
          const { rows: tables } = await client.query<{ name: string }>(
            "SELECT tablename AS name FROM pg_tables WHERE schemaname = 'public'",
          );
          const { rows: objects } = await client.query<{ name: string }>(`
            SELECT conname AS name FROM pg_constraint WHERE connamespace = 'public'::regnamespace
            UNION SELECT indexname FROM pg_indexes WHERE schemaname = 'public'
            UNION SELECT tgname FROM pg_trigger WHERE NOT tgisinternal
          `);
          if (!["Usuario", "Categoria", "Lancamento", "Conta", "_prisma_migrations"].every(
            (name) => tables.some((row) => row.name === name),
          ) || !constraints.every((name) => objects.some((row) => row.name === name))) {
            throw new Error("DB_SCHEMA");
          }
          const { rowCount } = await client.query(
            'SELECT 1 FROM "_prisma_migrations" WHERE migration_name = $1 AND finished_at IS NOT NULL AND rolled_back_at IS NULL',
            ["20261130000000_initial"],
          );
          if (rowCount !== 1) throw new Error("DB_MIGRATION");
        }
        console.log(`${target} / ${kind}: conexão e banco conferidos${verifyMigration && kind === "direct" ? ", com tabelas e restrições verificadas" : ""}.`);
      } catch (error) {
        const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
        const reason = /^[A-Z0-9_]{2,24}$/.test(code) ? ` (${code})` : "";
        throw new Error(`${target} / ${kind}: falha de conectividade, identidade ou esquema${reason}.`);
      } finally {
        await client.end().catch(() => undefined);
      }
    }
  }
}

check().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
