import type { Prisma } from "../../generated/prisma/client";
import { dataCivil, intervaloAno, intervaloMes } from "../../lib/datas";
import type { EntradaLancamento } from "./schemas";

const selecao = {
  id: true, tipo: true, valorCentavos: true, data: true, descricao: true,
  categoriaId: true, contaId: true, categoria: { select: { nome: true } },
} satisfies Prisma.LancamentoSelect;

export type RegistroLancamento = Prisma.LancamentoGetPayload<{ select: typeof selecao }>;
const tamanhoPagina = 20;

function colunas({ tipo, valorCentavos, data, categoriaId, descricao }: EntradaLancamento) {
  return { tipo, valorCentavos, data: dataCivil(data), categoriaId, descricao };
}

export function inserirLancamento(db: Prisma.TransactionClient, usuarioId: string, entrada: EntradaLancamento) {
  return db.lancamento.create({ data: { ...colunas(entrada), usuarioId }, select: selecao });
}

export async function atualizarLancamento(db: Prisma.TransactionClient, usuarioId: string, id: string, entrada: EntradaLancamento) {
  const [registro] = await db.lancamento.updateManyAndReturn({
    where: { id, usuarioId, contaId: null }, data: colunas(entrada), select: selecao,
  });
  return registro;
}

export function removerLancamento(db: Prisma.TransactionClient, usuarioId: string, id: string) {
  return db.lancamento.deleteMany({ where: { id, usuarioId, contaId: null } });
}

export function consultarVinculo(db: Prisma.TransactionClient, usuarioId: string, id: string) {
  return db.lancamento.findFirst({ where: { id, usuarioId }, select: { contaId: true } });
}

export function agruparLancamentos(db: Prisma.TransactionClient, where: Prisma.LancamentoWhereInput & { usuarioId: string }) {
  return db.lancamento.groupBy({ by: ["tipo"], where, _sum: { valorCentavos: true }, _count: true });
}

export function faturamentoAnual(db: Prisma.TransactionClient, usuarioId: string, ano: string) {
  return db.lancamento.aggregate({
    where: { usuarioId, tipo: "RECEITA", data: intervaloAno(ano) }, _sum: { valorCentavos: true },
  });
}

export async function consultarLancamentos(
  db: Prisma.TransactionClient, usuarioId: string, mes: string, pagina: number, tipo?: string, categoriaId?: string,
) {
  const where = { usuarioId, data: intervaloMes(mes), tipo, categoriaId };
  const totais = await agruparLancamentos(db, where);
  const totalPaginas = Math.max(1, Math.ceil(totais.reduce((n, row) => n + row._count, 0) / tamanhoPagina));
  const paginaAtual = Math.min(pagina, totalPaginas);
  const itens = await db.lancamento.findMany({
    where, select: selecao, skip: (paginaAtual - 1) * tamanhoPagina, take: tamanhoPagina,
    orderBy: [{ data: "desc" }, { criadoEm: "desc" }, { id: "desc" }],
  });
  return { itens, totais, pagina: paginaAtual, totalPaginas };
}
