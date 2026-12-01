import { randomUUID } from "node:crypto";
import { setTimeout } from "node:timers/promises";
import { describe, expect, it } from "vitest";
import type { Prisma } from "../../src/generated/prisma/client";
import { dataCivil, diaAtual } from "../../src/lib/datas";
import { categoriasPadrao } from "../../src/modules/categorias/repository";
import type { TipoConta } from "../../src/modules/contas/schemas";
import { baixarConta, baixarContaNaTransacao, criarConta, listarContas } from "../../src/modules/contas/service";
import { editarLancamento, excluirLancamento, listarLancamentos } from "../../src/modules/lancamentos/service";
import { setupTestingDatabase, transactionLimits } from "./testing-db";

const db = setupTestingDatabase();
const rollback = new Error("Encerrar a transação de teste de contas.");
const hoje = "2026-12-01";

async function usuario(tx: Prisma.TransactionClient) {
  return tx.usuario.create({
    data: { nome: "Pessoa Teste", email: `vitest-contas-${randomUUID()}@example.invalid`, senhaHash: "fixture" },
    select: { id: true, email: true },
  });
}

async function dados(tx: Prisma.TransactionClient, tipo: TipoConta, vencimento = "2030-12-03") {
  const [categoria] = await categoriasPadrao(tx, tipo === "A_PAGAR" ? "DESPESA" : "RECEITA");
  return { tipo, vencimento, descricao: "Conta fictícia Vitest", categoriaId: categoria.id, valorCentavos: 1250 };
}

async function fixture(teste: (tx: Prisma.TransactionClient, id: string) => Promise<void>) {
  await db.$transaction(async (tx) => {
    await teste(tx, (await usuario(tx)).id);
    throw rollback;
  }, transactionLimits).catch((error) => { if (error !== rollback) throw error; });
}

// Só os cenários que precisam de conexões independentes usam dados confirmados.
async function contaConfirmada(teste: (usuarioId: string, contaId: string) => Promise<void>) {
  const { titular, conta } = await db.$transaction(async (tx) => {
    const titular = await usuario(tx);
    return { titular, conta: await criarConta(tx, titular.id, await dados(tx, "A_PAGAR")) };
  }, transactionLimits);
  try {
    await teste(titular.id, conta.id);
  } finally {
    await db.usuario.delete({ where: { id: titular.id, email: titular.email } });
  }
}

describe("Contas em testing", () => {
  it.each(["A_PAGAR", "A_RECEBER"] as const)("CTA-I01 cadastra %s aberta, sem afetar totais realizados", (tipo) =>
    fixture(async (tx, id) => {
      const entrada = await dados(tx, tipo);
      await expect(criarConta(tx, id, entrada)).resolves.toMatchObject({ ...entrada, status: "ABERTA", baixadaEm: null });
      await expect(tx.lancamento.count({ where: { usuarioId: id } })).resolves.toBe(0);
      await expect(listarLancamentos(tx, id, { pagina: 1, mes: "2030-12" }))
        .resolves.toMatchObject({ totais: { receitas: 0, despesas: 0 } });
    }),
  );

  it("CTA-I02 rejeita categoria incompatível ou privada de outro titular", () => fixture(async (tx, id) => {
    const pagar = await dados(tx, "A_PAGAR");
    const receber = await dados(tx, "A_RECEBER");
    const outro = await usuario(tx);
    const privada = await tx.categoria.create({ data: { nome: "Privada teste", tipo: "DESPESA", usuarioId: outro.id } });
    for (const categoriaId of [receber.categoriaId, privada.id]) {
      await expect(criarConta(tx, id, { ...pagar, categoriaId })).rejects.toMatchObject({ status: 422 });
    }
  }));

  it("CTA-I03 ordena por vencimento, filtra por tipo e titular e soma apenas as abertas", () => fixture(async (tx, id) => {
    const tarde = await criarConta(tx, id, await dados(tx, "A_PAGAR", "2026-12-20"));
    const cedo = await criarConta(tx, id, await dados(tx, "A_PAGAR", "2026-11-30"));
    await criarConta(tx, id, await dados(tx, "A_RECEBER"));
    const outro = await usuario(tx);
    await criarConta(tx, outro.id, await dados(tx, "A_PAGAR"));
    await baixarContaNaTransacao(tx, id, cedo.id, hoje);
    const lista = await listarContas(tx, id, { tipo: "A_PAGAR" });
    expect(lista.itens.map(({ id }) => id)).toEqual([cedo.id, tarde.id]);
    expect(lista.totalEmAberto).toBe(tarde.valorCentavos);
    await expect(listarContas(tx, id, { tipo: "A_PAGAR", status: "BAIXADA" })).resolves.toMatchObject({
      itens: [expect.objectContaining({ id: cedo.id })], totalEmAberto: tarde.valorCentavos,
    });
    await expect(baixarContaNaTransacao(tx, outro.id, tarde.id, hoje)).rejects.toMatchObject({ status: 404 });
  }));

  it.each([["A_PAGAR", "DESPESA"], ["A_RECEBER", "RECEITA"]] as const)(
    "CTA-I04 baixa %s, gera %s e preserva o vínculo", (tipo, movimento) => fixture(async (tx, id) => {
      const entrada = await dados(tx, tipo);
      const conta = await criarConta(tx, id, entrada);
      const resultado = await baixarContaNaTransacao(tx, id, conta.id, hoje);
      expect(resultado).toMatchObject({
        criado: true, conta: { status: "BAIXADA", baixadaEm: hoje },
        lancamento: {
          contaId: conta.id, tipo: movimento, valorCentavos: entrada.valorCentavos,
          categoriaId: entrada.categoriaId, descricao: entrada.descricao, data: hoje,
        },
      });
      await expect(baixarContaNaTransacao(tx, id, conta.id, "2026-12-02"))
        .resolves.toEqual({ ...resultado, criado: false });
      await expect(listarLancamentos(tx, id, { pagina: 1, mes: "2026-12" })).resolves.toMatchObject({
        itens: [expect.objectContaining({ id: resultado.lancamento.id, contaId: conta.id })],
        totais: { receitas: movimento === "RECEITA" ? entrada.valorCentavos : 0, despesas: movimento === "DESPESA" ? entrada.valorCentavos : 0 },
      });
      await expect(editarLancamento(tx, id, resultado.lancamento.id, {
        ...entrada, data: hoje, tipo: movimento,
      })).rejects.toMatchObject({ status: 409 });
      await expect(excluirLancamento(tx, id, resultado.lancamento.id)).rejects.toMatchObject({ status: 409 });
    }),
  );

  it("CTA-I05 duas transações concorrentes disputam a linha e geram um único lançamento", () => contaConfirmada(async (id, contaId) => {
    const primeiraPronta = Promise.withResolvers<void>();
    const segundaPronta = Promise.withResolvers<number>();
    void segundaPronta.promise.catch(() => undefined);
    const opcoes = { ...transactionLimits, isolationLevel: "ReadCommitted" } as const;

    const primeira = db.$transaction(async (tx) => {
      const [{ pid }] = await tx.$queryRaw<{ pid: number }[]>`SELECT pg_backend_pid() AS pid`;
      const res = await baixarContaNaTransacao(tx, id, contaId, hoje);
      primeiraPronta.resolve();
      const concorrente = await segundaPronta.promise;
      expect(concorrente).not.toBe(pid);
      // A primeira transação só confirma depois de observar o bloqueio da segunda no banco.
      const inicio = Date.now();
      while (Date.now() - inicio < 4000) {
        const [{ bloqueada }] = await tx.$queryRaw<{ bloqueada: boolean }[]>
          `SELECT ${pid}::int = ANY(pg_blocking_pids(${concorrente}::int)) AS bloqueada`;
        if (bloqueada) return res;
        await setTimeout(50);
      }
      throw new Error("O PostgreSQL não registrou a disputa de bloqueio esperada.");
    }, opcoes).catch((error) => { primeiraPronta.reject(error); throw error; });

    const segunda = db.$transaction(async (tx) => {
      await primeiraPronta.promise;
      const [{ pid }] = await tx.$queryRaw<{ pid: number }[]>`SELECT pg_backend_pid() AS pid`;
      segundaPronta.resolve(pid);
      return baixarContaNaTransacao(tx, id, contaId, hoje);
    }, opcoes).catch((error) => { segundaPronta.reject(error); throw error; });

    const resultados = await Promise.allSettled([primeira, segunda]);
    for (const resultado of resultados) if (resultado.status === "rejected") throw resultado.reason;
    const [criacao, repeticao] = await Promise.all([primeira, segunda]);
    expect(criacao.criado).toBe(true);
    expect(repeticao).toEqual({ ...criacao, criado: false });
    await expect(db.lancamento.count({ where: { usuarioId: id, contaId } })).resolves.toBe(1);
  }));

  it("CTA-I06 reverte a atualização da conta se a gravação do lançamento falhar", () => contaConfirmada(async (id, contaId) => {
    const conta = await db.conta.findUniqueOrThrow({ where: { id: contaId, usuarioId: id } });
    await db.lancamento.create({ data: {
      tipo: "DESPESA", valorCentavos: conta.valorCentavos, data: dataCivil(hoje),
      categoriaId: conta.categoriaId, usuarioId: id, contaId,
    } });
    await expect(baixarConta(db, id, contaId)).rejects.toMatchObject({ code: "P2002" });
    await expect(db.conta.findUnique({ where: { id: contaId, usuarioId: id } }))
      .resolves.toMatchObject({ status: "ABERTA", baixadaEm: null });
    await expect(db.lancamento.count({ where: { usuarioId: id, contaId } })).resolves.toBe(1);
  }));

  it("CTA-I07 baixa pelo serviço com o dia corrente de São Paulo", () => contaConfirmada(async (id, contaId) => {
    const hojeAntes = diaAtual();
    const resultado = await baixarConta(db, id, contaId);
    expect([hojeAntes, diaAtual()]).toContain(resultado.conta.baixadaEm);
    expect(resultado.lancamento.data).toBe(resultado.conta.baixadaEm);
  }));
});
