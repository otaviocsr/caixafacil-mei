import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { Prisma } from "../../src/generated/prisma/client";
import { categoriasPadrao } from "../../src/modules/categorias/repository";
import { baixarContaNaTransacao, criarConta } from "../../src/modules/contas/service";
import { resumirDashboard } from "../../src/modules/dashboard/service";
import { criarLancamento, editarLancamento, excluirLancamento } from "../../src/modules/lancamentos/service";
import { resumirMei } from "../../src/modules/mei/service";
import { setupTestingDatabase, transactionLimits } from "./testing-db";

const db = setupTestingDatabase();
const rollback = new Error("Reverter dados fictícios de resumo.");

beforeAll(() => { vi.stubEnv("MEI_LIMITES_ANUAIS_CENTAVOS", ""); });
afterAll(() => { vi.unstubAllEnvs(); });

function usuario(tx: Prisma.TransactionClient) {
  return tx.usuario.create({ data: {
    nome: "Pessoa Teste", email: `vitest-resumo-${randomUUID()}@example.invalid`, senhaHash: "fixture",
  } });
}

async function fixture(teste: (tx: Prisma.TransactionClient, id: string, receita: string, despesa: string) => Promise<void>) {
  await db.$transaction(async (tx) => {
    const { id } = await usuario(tx);
    const [receita] = await categoriasPadrao(tx, "RECEITA");
    const [despesa] = await categoriasPadrao(tx, "DESPESA");
    await teste(tx, id, receita.id, despesa.id);
    throw rollback;
  }, transactionLimits).catch((error) => { if (error !== rollback) throw error; });
}

const lancamento = (tipo: "RECEITA" | "DESPESA", valorCentavos: number, data: string, categoriaId: string) => ({
  tipo, valorCentavos, data, categoriaId, descricao: null,
});

describe("Dashboard e Meu MEI em testing", () => {
  it("RES-I01 agrupa receitas, despesas e saldo por mês na virada do ano", () => fixture(async (tx, id, receita, despesa) => {
    await criarLancamento(tx, id, lancamento("RECEITA", 2300, "2026-12-01", receita));
    await criarLancamento(tx, id, lancamento("RECEITA", 1200, "2026-12-31", receita));
    await criarLancamento(tx, id, lancamento("DESPESA", 800, "2026-12-31", despesa));
    await criarLancamento(tx, id, lancamento("DESPESA", 1900, "2027-01-01", despesa));
    await expect(resumirDashboard(tx, id, "2026-12", "2026")).resolves.toMatchObject({
      receitasCentavos: 3500, despesasCentavos: 800, saldoCentavos: 2700, movimentacoes: 3,
      mei: { ano: "2026", faturamentoCentavos: 3500 },
    });
    await expect(resumirDashboard(tx, id, "2027-01", "2026")).resolves.toMatchObject({
      receitasCentavos: 0, despesasCentavos: 1900, saldoCentavos: -1900, movimentacoes: 1,
      mei: { ano: "2026", faturamentoCentavos: 3500 },
    });
    await expect(resumirDashboard(tx, id, "2026-11", "2026")).resolves.toMatchObject({
      receitasCentavos: 0, despesasCentavos: 0, saldoCentavos: 0, movimentacoes: 0,
    });
  }));

  it("RES-I02 usa só as receitas do ano e preserva o faturamento de ano sem limite", () => fixture(async (tx, id, receita, despesa) => {
    await criarLancamento(tx, id, lancamento("RECEITA", 1300, "2026-01-01", receita));
    await criarLancamento(tx, id, lancamento("RECEITA", 1700, "2026-12-31", receita));
    await criarLancamento(tx, id, lancamento("DESPESA", 900, "2026-12-31", despesa));
    await criarLancamento(tx, id, lancamento("RECEITA", 4500, "2027-01-01", receita));
    await expect(resumirMei(tx, id, "2026")).resolves.toMatchObject({ faturamentoCentavos: 3000, limiteCentavos: 8100000 });
    await expect(resumirMei(tx, id, "2027")).resolves.toMatchObject({
      ano: "2027", faturamentoCentavos: 4500, limiteCentavos: null, percentual: null, nivel: "SEM_CONFIGURACAO",
    });
  }));

  it("RES-I03 exclui abertas dos totais e inclui baixas sem duplicar", () => fixture(async (tx, id, receita, despesa) => {
    const receber = await criarConta(tx, id, {
      tipo: "A_RECEBER", descricao: "Receber teste", categoriaId: receita, vencimento: "2026-12-20", valorCentavos: 700,
    });
    const pagar = await criarConta(tx, id, {
      tipo: "A_PAGAR", descricao: "Pagar teste", categoriaId: despesa, vencimento: "2026-12-10", valorCentavos: 200,
    });
    const aberto = await resumirDashboard(tx, id, "2026-12", "2026");
    expect(aberto).toMatchObject({ receitasCentavos: 0, despesasCentavos: 0, saldoCentavos: 0, mei: { faturamentoCentavos: 0 } });
    expect(aberto.proximasContas.map(({ id }) => id)).toEqual([pagar.id, receber.id]);
    await baixarContaNaTransacao(tx, id, receber.id, "2026-12-01");
    await baixarContaNaTransacao(tx, id, receber.id, "2026-12-02");
    await baixarContaNaTransacao(tx, id, pagar.id, "2026-12-01");
    await expect(resumirDashboard(tx, id, "2026-12", "2026")).resolves.toMatchObject({
      receitasCentavos: 700, despesasCentavos: 200, saldoCentavos: 500,
      movimentacoes: 2, proximasContas: [], mei: { faturamentoCentavos: 700 },
    });
  }));

  it("RES-I04 isola usuários no saldo, faturamento e próximas contas", () => fixture(async (tx, id, receita) => {
    const outro = await usuario(tx);
    await criarLancamento(tx, outro.id, lancamento("RECEITA", 5000, "2026-12-01", receita));
    await criarConta(tx, outro.id, {
      tipo: "A_RECEBER", descricao: "Outra conta teste", categoriaId: receita, vencimento: "2026-12-21", valorCentavos: 1000,
    });
    await expect(resumirDashboard(tx, id, "2026-12", "2026")).resolves.toMatchObject({
      receitasCentavos: 0, saldoCentavos: 0, proximasContas: [], mei: { faturamentoCentavos: 0 },
    });
    await expect(resumirMei(tx, id, "2026")).resolves.toMatchObject({ faturamentoCentavos: 0 });
  }));

  it("RES-I05 reflete criação, edição e exclusão nos resumos", () => fixture(async (tx, id, receita) => {
    const entrada = lancamento("RECEITA", 1500, "2026-12-01", receita);
    const registro = await criarLancamento(tx, id, entrada);
    await expect(resumirDashboard(tx, id, "2026-12", "2026")).resolves.toMatchObject({ saldoCentavos: 1500 });
    await editarLancamento(tx, id, registro.id, { ...entrada, valorCentavos: 2000 });
    await expect(resumirMei(tx, id, "2026")).resolves.toMatchObject({ faturamentoCentavos: 2000 });
    await excluirLancamento(tx, id, registro.id);
    await expect(resumirDashboard(tx, id, "2026-12", "2026")).resolves.toMatchObject({
      saldoCentavos: 0, movimentacoes: 0, mei: { faturamentoCentavos: 0 },
    });
  }));
});
