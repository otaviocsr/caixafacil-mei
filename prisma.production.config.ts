import { defineConfig } from "prisma/config";
import { productionReleaseUrls } from "./src/lib/database-env.ts";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "node prisma/seed.ts --production" },
  datasource: { url: productionReleaseUrls().direct.href },
});
