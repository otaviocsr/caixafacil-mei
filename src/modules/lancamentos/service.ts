import type { Prisma } from "../../generated/prisma/client";
import { diaAtual } from "../../lib/datas";
import { categoriaPadrao } from "../categorias/repository";
import {
  atualizarLancamento, consultarLancamentos, consultarVinculo, inserirLancamento, removerLancamento, type RegistroLancamento,
} from "./repository";
import { type EntradaLancamento, type FiltroLancamento, type LancamentoDTO, tipoSchema } from "./schemas";

export class ErroLancamento extends Error {
  constructor(public status: 404 | 409 | 422, message: string, public campo?: string) {
    super(message);
  }
}

function serializar(registro: RegistroLancamento): LancamentoDTO {
  return { ...registro, tipo: tipoSchema.parse(registro.tipo), data: registro.data.toISOString().slice(0, 10) };
}

async function validarCategoria(db: Prisma.TransactionClient, id: string, tipo?: string) {
  const categoria = await categoriaPadrao(db, id);
  if (!categoria || (tipo && categoria.tipo !== tipo)) {
    throw new ErroLancamento(422, "Selecione uma categoria padrão compatível.", "categoriaId");
  }
}

export async function listarLancamentos(db: Prisma.TransactionClient, usuarioId: string, filtros: FiltroLancamento) {
  if (filtros.categoriaId) await validarCategoria(db, filtros.categoriaId, filtros.tipo);
  const consulta = await consultarLancamentos(
    db, usuarioId, filtros.mes ?? diaAtual().slice(0, 7), filtros.pagina, filtros.tipo, filtros.categoriaId,
  );
  const soma = (tipo: string) => consulta.totais.find((row) => row.tipo === tipo)?._sum.valorCentavos ?? 0;
  return { ...consulta, itens: consulta.itens.map(serializar), totais: { receitas: soma("RECEITA"), despesas: soma("DESPESA") } };
}

export async function criarLancamento(db: Prisma.TransactionClient, usuarioId: string, entrada: EntradaLancamento) {
  await validarCategoria(db, entrada.categoriaId, entrada.tipo);
  return serializar(await inserirLancamento(db, usuarioId, entrada));
}

async function verificarAlteravel(db: Prisma.TransactionClient, usuarioId: string, id: string): Promise<never> {
  const registro = await consultarVinculo(db, usuarioId, id);
  if (registro?.contaId) throw new ErroLancamento(409, "Lançamentos vinculados a contas não podem ser alterados diretamente.");
  throw new ErroLancamento(404, "Lançamento não encontrado.");
}

export async function editarLancamento(db: Prisma.TransactionClient, usuarioId: string, id: string, entrada: EntradaLancamento) {
  await validarCategoria(db, entrada.categoriaId, entrada.tipo);
  const registro = await atualizarLancamento(db, usuarioId, id, entrada);
  return registro ? serializar(registro) : verificarAlteravel(db, usuarioId, id);
}

export async function excluirLancamento(db: Prisma.TransactionClient, usuarioId: string, id: string) {
  const { count } = await removerLancamento(db, usuarioId, id);
  if (!count) await verificarAlteravel(db, usuarioId, id);
}
