import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { checkedDatabaseUrls, databaseTarget } from "../src/lib/database-env.ts";

try {
  const target = databaseTarget();
  checkedDatabaseUrls();

  const require = createRequire(import.meta.url);
  const manifestPath = require.resolve("prisma/package.json");
  const manifest = require(manifestPath) as { bin: { prisma: string } };
  const cli = resolve(dirname(manifestPath), manifest.bin.prisma);
  const result = spawnSync(process.execPath, [cli, "migrate", "deploy"], {
    env: { ...process.env, DB_TARGET: target },
    encoding: "utf8",
  });

  if (result.status !== 0) {
    const code = result.stderr?.match(/\bP\d{4}\b/)?.[0];
    throw new Error(`Falha de migração em ${target}${code ? ` (${code})` : ""}.`);
  }
  console.log(`${target}: migrações versionadas em dia.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : "Falha de migração.");
  process.exitCode = 1;
}
