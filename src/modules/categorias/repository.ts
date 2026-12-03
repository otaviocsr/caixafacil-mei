import type { Prisma } from "../../generated/prisma/client";
import type { Tipo } from "../lancamentos/schemas";

const padrao = { padrao: true, usuarioId: null } as const;

export function categoriasPadrao(db: Prisma.TransactionClient, tipo?: Tipo) {
  return db.categoria.findMany({
    where: { ...padrao, tipo },
    select: { id: true, nome: true, tipo: true },
    orderBy: [{ nome: "asc" }, { id: "asc" }],
  });
}

export function categoriaPadrao(db: Prisma.TransactionClient, id: string) {
  return db.categoria.findFirst({ where: { ...padrao, id }, select: { tipo: true } });
}
