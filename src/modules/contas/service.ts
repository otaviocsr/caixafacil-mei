import type { Prisma, PrismaClient } from "../../generated/prisma/client";
import { dataCivil, diaAtual } from "../../lib/datas";
import { categoriaPadrao } from "../categorias/repository";
import { ErroFinanceiro } from "../erro-financeiro";
import {
  buscarContaComLancamento, buscarContas, inserirConta, inserirLancamentoDaBaixa, marcarContaBaixada, type RegistroConta,
} from "./repository";
import { type ContaDTO, type EntradaConta, type FiltroConta, statusContaSchema, tipoContaSchema, tipoLancamentoDaConta } from "./schemas";

function serializar({ tipo, status, vencimento, baixadaEm, ...conta }: RegistroConta): ContaDTO {
  return {
    ...conta, tipo: tipoContaSchema.parse(tipo), status: statusContaSchema.parse(status),
    vencimento: vencimento.toISOString().slice(0, 10), baixadaEm: baixadaEm?.toISOString().slice(0, 10) ?? null,
  };
}

export async function criarConta(db: Prisma.TransactionClient, usuarioId: string, entrada: EntradaConta) {
  const categoria = await categoriaPadrao(db, entrada.categoriaId);
  if (categoria?.tipo !== tipoLancamentoDaConta(entrada.tipo)) {
    throw new ErroFinanceiro(422, "Selecione uma categoria padrão compatível.", "categoriaId");
  }
  return serializar(await inserirConta(db, usuarioId, entrada));
}

export async function listarContas(db: Prisma.TransactionClient, usuarioId: string, filtro: FiltroConta) {
  const { itens, totalEmAberto } = await buscarContas(db, usuarioId, filtro);
  return { itens: itens.map(serializar), totalEmAberto };
}

export async function baixarContaNaTransacao(db: Prisma.TransactionClient, usuarioId: string, id: string, hoje: string) {
  const data = dataCivil(hoje);
  // Em READ COMMITTED, o PostgreSQL reavalia status após liberar o bloqueio da linha.
  const conta = await marcarContaBaixada(db, usuarioId, id, data);
  if (conta) {
    const lancamento = await inserirLancamentoDaBaixa(db, usuarioId, conta, tipoLancamentoDaConta(tipoContaSchema.parse(conta.tipo)), data);
    return { criado: true, conta: serializar(conta), lancamento: { ...lancamento, data: hoje } };
  }

  const existente = await buscarContaComLancamento(db, usuarioId, id);
  if (!existente) throw new ErroFinanceiro(404, "Conta não encontrada.");
  const { lancamento, ...registro } = existente;
  if (registro.status !== "BAIXADA" || !lancamento) throw new Error("Conta sem lançamento de baixa consistente.");
  return {
    criado: false, conta: serializar(registro),
    lancamento: { ...lancamento, data: lancamento.data.toISOString().slice(0, 10) },
  };
}

export function baixarConta(db: Pick<PrismaClient, "$transaction">, usuarioId: string, id: string) {
  return db.$transaction(
    (tx) => baixarContaNaTransacao(tx, usuarioId, id, diaAtual()),
    { isolationLevel: "ReadCommitted", maxWait: 10000, timeout: 15000 },
  );
}
