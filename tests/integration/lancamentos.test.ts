import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import type { Prisma } from "../../src/generated/prisma/client";
import { dataCivil } from "../../src/lib/datas";
import { categoriasPadrao } from "../../src/modules/categorias/repository";
import { criarLancamento, editarLancamento, excluirLancamento, listarLancamentos } from "../../src/modules/lancamentos/service";
import { setupTestingDatabase, transactionLimits } from "./testing-db";

const db = setupTestingDatabase();
const rollback = new Error("Reverter registros fictícios de lançamentos.");

function usuario(tx: Prisma.TransactionClient) {
  return tx.usuario.create({ data: { nome: "Pessoa Teste", email: `vitest-fin-${randomUUID()}@example.invalid`, senhaHash: "fixture" } });
}

async function fixture(test: (tx: Prisma.TransactionClient, id: string, receita: string, despesa: string) => Promise<void>) {
  await db.$transaction(async (tx) => {
    const { id } = await usuario(tx);
    const receita = (await categoriasPadrao(tx, "RECEITA"))[0].id;
    const despesa = (await categoriasPadrao(tx, "DESPESA"))[0].id;
    await test(tx, id, receita, despesa);
    throw rollback;
  }, transactionLimits).catch((error) => { if (error !== rollback) throw error; });
}

const dados = (categoriaId: string, tipo: "RECEITA" | "DESPESA" = "RECEITA", data = "2026-11-02") => ({
  tipo, valorCentavos: 1234, data, categoriaId, descricao: "Lançamento Vitest",
});

describe("Lançamentos no banco testing", () => {
  it("FIN-I01 cadastra receita em centavos e devolve a data civil", () => fixture(async (tx, id, receita) => {
    await expect(criarLancamento(tx, id, dados(receita))).resolves.toMatchObject({
      tipo: "RECEITA", valorCentavos: 1234, data: "2026-11-02", categoriaId: receita,
    });
  }));

  it("FIN-I02 cadastra despesa e rejeita categoria incompatível", () => fixture(async (tx, id, receita, despesa) => {
    await expect(criarLancamento(tx, id, dados(despesa, "DESPESA"))).resolves.toMatchObject({ tipo: "DESPESA" });
    await expect(criarLancamento(tx, id, dados(receita, "DESPESA"))).rejects.toMatchObject({ status: 422 });
  }));

  it("FIN-I03 edita e exclui lançamento do titular, atualizando totais", () => fixture(async (tx, id, receita, despesa) => {
    const item = await criarLancamento(tx, id, dados(receita));
    await expect(editarLancamento(tx, id, item.id, { ...dados(despesa, "DESPESA"), valorCentavos: 750 }))
      .resolves.toMatchObject({ valorCentavos: 750, tipo: "DESPESA" });
    await expect(listarLancamentos(tx, id, { mes: "2026-11", pagina: 1 }))
      .resolves.toMatchObject({ totais: { receitas: 0, despesas: 750 } });
    await excluirLancamento(tx, id, item.id);
    await expect(listarLancamentos(tx, id, { mes: "2026-11", pagina: 1 }))
      .resolves.toMatchObject({ itens: [], totais: { receitas: 0, despesas: 0 } });
  }));

  it("FIN-I04 ordena por data, aplica filtros e soma todas as páginas", () => fixture(async (tx, id, receita, despesa) => {
    const alterna = (await categoriasPadrao(tx, "RECEITA")).find((categoria) => categoria.id !== receita)!;
    await tx.lancamento.createMany({ data: Array.from({ length: 21 }, (_, i) => ({
      ...dados(receita), data: dataCivil(`2026-11-${String(i + 1).padStart(2, "0")}`),
      usuarioId: id, valorCentavos: 100,
    })) });
    await criarLancamento(tx, id, dados(despesa, "DESPESA"));
    await criarLancamento(tx, id, dados(alterna.id));
    await criarLancamento(tx, id, dados(receita, "RECEITA", "2026-10-31"));

    const filtros = { mes: "2026-11", tipo: "RECEITA", categoriaId: receita } as const;
    const primeira = await listarLancamentos(tx, id, { ...filtros, pagina: 1 });
    const segunda = await listarLancamentos(tx, id, { ...filtros, pagina: 2 });
    expect(primeira.itens.map(({ data }) => data)).toEqual(
      Array.from({ length: 20 }, (_, i) => `2026-11-${String(21 - i).padStart(2, "0")}`),
    );
    expect(segunda.itens.map(({ data }) => data)).toEqual(["2026-11-01"]);
    expect(primeira).toMatchObject({ pagina: 1, totalPaginas: 2, totais: { receitas: 2100, despesas: 0 } });
    expect(segunda).toMatchObject({ pagina: 2, totalPaginas: 2, totais: primeira.totais });
    await expect(listarLancamentos(tx, id, { mes: "2026-11", pagina: 1 }))
      .resolves.toMatchObject({ totais: { receitas: 3334, despesas: 1234 } });
  }));

  it("FIN-I05 isola consultas e alterações e rejeita categoria privada de outro titular", () => fixture(async (tx, id, receita) => {
    const outro = await usuario(tx);
    const item = await criarLancamento(tx, id, dados(receita));
    const privada = await tx.categoria.create({ data: { nome: "Privada Vitest", tipo: "RECEITA", usuarioId: outro.id } });
    await expect(listarLancamentos(tx, outro.id, { mes: "2026-11", pagina: 1 }))
      .resolves.toMatchObject({ itens: [], totais: { receitas: 0, despesas: 0 } });
    await expect(editarLancamento(tx, outro.id, item.id, dados(receita))).rejects.toMatchObject({ status: 404 });
    await expect(excluirLancamento(tx, outro.id, item.id)).rejects.toMatchObject({ status: 404 });
    await expect(criarLancamento(tx, id, dados(privada.id))).rejects.toMatchObject({ status: 422 });
    await expect(listarLancamentos(tx, id, { categoriaId: privada.id, pagina: 1 })).rejects.toMatchObject({ status: 422 });
  }));

  it("FIN-I06 bloqueia alteração e exclusão de lançamento vinculado", () => fixture(async (tx, id, receita) => {
    const dia = dataCivil("2026-11-02");
    const conta = await tx.conta.create({ data: {
      tipo: "A_RECEBER", descricao: "Conta Teste", usuarioId: id, categoriaId: receita,
      vencimento: dia, status: "BAIXADA", baixadaEm: dia, valorCentavos: 1234,
    } });
    const item = await tx.lancamento.create({ data: {
      ...dados(receita), data: dia, usuarioId: id, contaId: conta.id,
    } });
    await expect(editarLancamento(tx, id, item.id, dados(receita))).rejects.toMatchObject({ status: 409 });
    await expect(excluirLancamento(tx, id, item.id)).rejects.toMatchObject({ status: 409 });
    await expect(tx.lancamento.findUnique({ where: { id: item.id } })).resolves.toMatchObject({ contaId: conta.id });
  }));
});
