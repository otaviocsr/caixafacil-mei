import "dotenv/config";
import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { seedStandardCategories, standardCategories } from "../../prisma/seed-categories.ts";
import type { Prisma } from "../../src/generated/prisma/client.ts";
import { createPrismaClient } from "../../src/lib/db.ts";

const db = createPrismaClient("testing");
const rollback = new Error("Encerrar a transação de teste sem persistir dados fictícios.");
const date = new Date("2026-11-06T00:00:00.000Z");
const checkViolation = { code: "P2010", meta: { driverAdapterError: { cause: { code: "23514" } } } };

async function withFixture(test: (tx: Prisma.TransactionClient, email: string) => Promise<void>) {
  try {
    await db.$transaction(async (tx) => {
      await test(tx, `vitest-${randomUUID()}@example.invalid`);
      throw rollback;
    }, { timeout: 15000 });
  } catch (error) {
    if (error !== rollback) throw error;
  }
}

function createUser(tx: Prisma.TransactionClient, email: string) {
  return tx.usuario.create({ data: { email, nome: "Pessoa Teste Vitest", senhaHash: "fixture-sem-senha-real" } });
}

async function fixture(tx: Prisma.TransactionClient, email: string) {
  const user = await createUser(tx, email);
  const category = await tx.categoria.create({
    data: { nome: "Categoria Vitest", tipo: "RECEITA", usuarioId: user.id },
  });
  const account = await tx.conta.create({
    data: {
      usuarioId: user.id,
      categoriaId: category.id,
      tipo: "A_RECEBER",
      descricao: "Conta Vitest",
      valorCentavos: 12345,
      vencimento: date,
    },
  });
  return { user, category, account };
}

function launchData(userId: string, categoryId: string, accountId?: string) {
  return {
    usuarioId: userId, categoriaId: categoryId, contaId: accountId,
    tipo: "RECEITA", data: date, valorCentavos: 12345,
  };
}

afterAll(() => db.$disconnect());

describe("Persistência no banco testing", () => {
  it("BD-01 conecta ao PostgreSQL", async () => {
    await expect(db.$queryRaw`SELECT 1 AS ok`).resolves.toEqual([{ ok: 1 }]);
  });

  it("BD-02 persiste e recupera centavos, data e relacionamentos", async () => {
    await withFixture(async (tx, email) => {
      const { user, category, account } = await fixture(tx, email);
      const entry = await tx.lancamento.create({ data: launchData(user.id, category.id, account.id) });
      const recovered = await tx.conta.findUniqueOrThrow({
        where: { id: account.id },
        include: { usuario: true, categoria: true, lancamento: true },
      });
      expect(recovered).toMatchObject({
        valorCentavos: 12345,
        vencimento: date,
        status: "ABERTA",
        usuario: { email },
        categoria: { id: category.id },
        lancamento: { id: entry.id, data: date, valorCentavos: 12345 },
      });
    });
  });

  it("BD-03 rejeita e-mail duplicado", async () => {
    await withFixture(async (tx, email) => {
      await createUser(tx, email);
      await expect(createUser(tx, email)).rejects.toMatchObject({ code: "P2002" });
    });
  });

  it("BD-04 rejeita e-mail fora da forma normalizada", async () => {
    await withFixture(async (tx, email) => {
      await expect(tx.$executeRaw`
        INSERT INTO "Usuario" ("id", "email", "nome", "senhaHash")
        VALUES (${randomUUID()}, ${email.toUpperCase()}, 'Pessoa Teste Vitest', 'fixture')
      `).rejects.toMatchObject(checkViolation);
    });
  });

  it("BD-05 rejeita segundo lançamento vinculado à mesma conta", async () => {
    await withFixture(async (tx, email) => {
      const { user, category, account } = await fixture(tx, email);
      const data = launchData(user.id, category.id, account.id);
      await tx.lancamento.create({ data });
      await expect(tx.lancamento.create({ data })).rejects.toMatchObject({ code: "P2002" });
    });
  });

  it("BD-06 rejeita categoria incompatível com o tipo da conta", async () => {
    await withFixture(async (tx, email) => {
      const { account } = await fixture(tx, email);
      await expect(tx.$executeRaw`
        UPDATE "Conta" SET "tipo" = 'A_PAGAR' WHERE "id" = ${account.id}
      `).rejects.toMatchObject(checkViolation);
    });
  });

  it("BD-07 rejeita lançamento com categoria privada de outro titular", async () => {
    await withFixture(async (tx, email) => {
      const { category } = await fixture(tx, email);
      const other = await createUser(tx, `outro-${email}`);
      await expect(tx.$executeRaw`
        INSERT INTO "Lancamento" ("id", "tipo", "valorCentavos", "data", "categoriaId", "usuarioId", "atualizadoEm")
        VALUES (${randomUUID()}, 'RECEITA', 100, DATE '2026-11-06', ${category.id}, ${other.id}, now())
      `).rejects.toMatchObject(checkViolation);
    });
  });

  it("BD-08 rejeita vínculo com conta pertencente a outro titular", async () => {
    await withFixture(async (tx, email) => {
      const { account } = await fixture(tx, email);
      const other = await createUser(tx, `outro-${email}`);
      const category = await tx.categoria.create({
        data: { nome: "Categoria Vitest", tipo: "RECEITA", usuarioId: other.id },
      });
      await expect(tx.lancamento.create({
        data: launchData(other.id, category.id, account.id),
      })).rejects.toMatchObject({ code: "P2003" });
    });
  });

  it("BD-09 executa o seed repetidamente sem duplicar categorias", async () => {
    await seedStandardCategories(db);
    await expect(seedStandardCategories(db)).resolves.toBe(0);
    const records = await db.categoria.findMany({
      where: {
        padrao: true, usuarioId: null,
        OR: standardCategories.map(([, nome, tipo]) => ({ nome, tipo })),
      },
      select: { nome: true, tipo: true },
    });
    expect(records).toHaveLength(10);
    expect(records).toEqual(expect.arrayContaining(
      standardCategories.map(([, nome, tipo]) => ({ nome, tipo })),
    ));
  });
});
