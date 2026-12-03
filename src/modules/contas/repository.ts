import type { Prisma } from "../../generated/prisma/client";
import { dataCivil } from "../../lib/datas";
import type { EntradaConta, FiltroConta } from "./schemas";

const selecao = {
  id: true, tipo: true, status: true, descricao: true, valorCentavos: true,
  vencimento: true, baixadaEm: true, categoriaId: true, categoria: { select: { nome: true } },
} satisfies Prisma.ContaSelect;

const selecaoBaixa = {
  id: true, tipo: true, valorCentavos: true, data: true, descricao: true, categoriaId: true, contaId: true,
} satisfies Prisma.LancamentoSelect;

export type RegistroConta = Prisma.ContaGetPayload<{ select: typeof selecao }>;

export function inserirConta(db: Prisma.TransactionClient, usuarioId: string, entrada: EntradaConta) {
  return db.conta.create({
    data: { ...entrada, vencimento: dataCivil(entrada.vencimento), usuarioId, status: "ABERTA" },
    select: selecao,
  });
}

export async function buscarContas(db: Prisma.TransactionClient, usuarioId: string, { tipo, status }: FiltroConta) {
  const filtro = { usuarioId, tipo };
  const itens = await db.conta.findMany({
    where: { ...filtro, status },
    orderBy: [{ vencimento: "asc" }, { criadoEm: "asc" }, { id: "asc" }],
    select: selecao,
  });
  if (status === "BAIXADA") {
    const { _sum } = await db.conta.aggregate({ where: { ...filtro, status: "ABERTA" }, _sum: { valorCentavos: true } });
    return { itens, totalEmAberto: _sum.valorCentavos ?? 0 };
  }
  return { itens, totalEmAberto: itens.reduce((total, item) => total + (item.status === "ABERTA" ? item.valorCentavos : 0), 0) };
}

export function buscarProximasContas(db: Prisma.TransactionClient, usuarioId: string) {
  return db.conta.findMany({
    where: { usuarioId, status: "ABERTA" },
    orderBy: [{ vencimento: "asc" }, { criadoEm: "asc" }, { id: "asc" }],
    take: 3,
    select: { id: true, tipo: true, descricao: true, vencimento: true, valorCentavos: true },
  });
}

export async function marcarContaBaixada(db: Prisma.TransactionClient, usuarioId: string, id: string, data: Date) {
  const [conta] = await db.conta.updateManyAndReturn({
    where: { id, usuarioId, status: "ABERTA" },
    data: { status: "BAIXADA", baixadaEm: data },
    select: selecao,
  });
  return conta;
}

export function buscarContaComLancamento(db: Prisma.TransactionClient, usuarioId: string, id: string) {
  return db.conta.findFirst({ where: { id, usuarioId }, select: { ...selecao, lancamento: { select: selecaoBaixa } } });
}

export function inserirLancamentoDaBaixa(db: Prisma.TransactionClient, usuarioId: string, conta: RegistroConta, tipo: string, data: Date) {
  return db.lancamento.create({
    data: {
      usuarioId, tipo, data, contaId: conta.id,
      descricao: conta.descricao, valorCentavos: conta.valorCentavos, categoriaId: conta.categoriaId,
    },
    select: selecaoBaixa,
  });
}
