import { databaseTarget } from "../src/lib/database-env.ts";
import { createPrismaClient } from "../src/lib/db.ts";
import { seedStandardCategories } from "./seed-categories.ts";

try {
  const target = databaseTarget();
  const client = createPrismaClient(target);
  try {
    const inserted = await seedStandardCategories(client);
    console.log(`${target}: ${inserted} categorias padrão inseridas.`);
  } finally {
    await client.$disconnect();
  }
} catch {
  console.error("Falha no seed. Confira a configuração local e o histórico de migrações.");
  process.exitCode = 1;
}
