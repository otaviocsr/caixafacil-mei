import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.ts";
import { checkedDatabaseUrls, ciDatabaseMode } from "./database-env.ts";

export function createPrismaClient(target: "development" | "testing" | "production") {
  if (process.env.NODE_ENV === "test" && target !== "testing") {
    throw new Error("O processo de testes só pode usar testing.");
  }
  if (target === "production" && ciDatabaseMode()) {
    throw new Error("O ambiente de CI não permite conexões de produção.");
  }
  const connectionString = target === "production"
    ? process.env.DATABASE_URL
    : checkedDatabaseUrls()[target].runtime.href;
  if (!connectionString) throw new Error("DATABASE_URL ausente.");

  return new PrismaClient({
    adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: 10000 }),
  });
}

const runtime = globalThis as typeof globalThis & { caixaFacilPrisma?: ReturnType<typeof createPrismaClient> };

export function getPrismaClient() {
  const target = process.env.NODE_ENV === "test" ? "testing"
    : process.env.NODE_ENV === "production" ? "production" : "development";
  return runtime.caixaFacilPrisma ??= createPrismaClient(target);
}
