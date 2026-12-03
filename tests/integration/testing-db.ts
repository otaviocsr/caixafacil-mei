import "dotenv/config";
import { afterAll, beforeAll } from "vitest";
import { createPrismaClient } from "../../src/lib/db";

export const transactionLimits = {
  maxWait: 10000,
  timeout: 15000,
};

export function setupTestingDatabase() {
  const db = createPrismaClient("testing");

  beforeAll(async () => {
    // O pool é aberto na primeira consulta. Aqueça-o antes do primeiro BEGIN.
    await db.$queryRaw`SELECT 1`;
  }, 15000);

  afterAll(() => db.$disconnect());
  return db;
}
