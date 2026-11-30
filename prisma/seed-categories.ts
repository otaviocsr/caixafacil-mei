import { Prisma, type PrismaClient } from "../src/generated/prisma/client.ts";

export const standardCategories = [
  ["vendas", "Vendas", "RECEITA"],
  ["servicos", "Serviços prestados", "RECEITA"],
  ["outras-receitas", "Outras receitas", "RECEITA"],
  ["materia-prima", "Matéria-prima e mercadorias", "DESPESA"],
  ["transporte", "Transporte", "DESPESA"],
  ["impostos", "Impostos (DAS-MEI)", "DESPESA"],
  ["marketing", "Marketing", "DESPESA"],
  ["aluguel", "Aluguel e contas fixas", "DESPESA"],
  ["equipamentos", "Equipamentos", "DESPESA"],
  ["outras-despesas", "Outras despesas", "DESPESA"],
] as const;

export function seedStandardCategories(client: PrismaClient) {
  const rows = standardCategories.map(
    ([key, name, type]) => Prisma.sql`(${`padrao-${key}`}, ${name}, ${type}, TRUE)`,
  );
  return client.$executeRaw`
    INSERT INTO "Categoria" ("id", "nome", "tipo", "padrao")
    VALUES ${Prisma.join(rows)}
    ON CONFLICT ("nome", "tipo") WHERE "padrao" AND "usuarioId" IS NULL DO NOTHING
  `;
}
