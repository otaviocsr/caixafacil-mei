import "dotenv/config";
import { defineConfig } from "prisma/config";
import { checkedDatabaseUrls, databaseTarget } from "./src/lib/database-env.ts";

const target = databaseTarget();
const remoteCommand = process.env.DB_TARGET !== undefined || process.env.NODE_ENV === "test";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "node --env-file-if-exists=.env prisma/seed.ts" },
  datasource: { url: remoteCommand ? checkedDatabaseUrls()[target].direct.href : undefined },
});
