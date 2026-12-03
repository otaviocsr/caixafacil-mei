import { describe, expect, it } from "vitest";
import { diaAtual } from "../../src/lib/datas";
import { maxCentavos, paraCentavos } from "../../src/lib/dinheiro";
import { entradaLancamento, filtroSchema } from "../../src/modules/lancamentos/schemas";

describe("Regras de entrada de lançamentos", () => {
  it.each([["R$ 1.234,56", 123456], ["1,2", 120], ["0,01", 1], ["21.474.836,47", maxCentavos]])(
    "FIN-U01 converte %s em centavos exatos", (entrada, esperado) => expect(paraCentavos(entrada)).toBe(esperado),
  );
  it.each(["0", "-5", "1,001", "1.23", "21.474.836,48", "1e3"])(
    "FIN-U02 rejeita %s como valor inválido", (entrada) => expect(paraCentavos(entrada)).toBeNull(),
  );

  const hoje = "2026-12-01";
  const dados = { tipo: "RECEITA", valorCentavos: 1500, data: hoje, categoriaId: "padrao", descricao: "  " };

  it("FIN-U03 valida o dia atual e normaliza a descrição em branco", () => {
    expect(entradaLancamento(hoje).parse(dados).descricao).toBeNull();
    expect(diaAtual(new Date("2026-12-02T02:59:00.000Z"))).toBe(hoje);
  });

  it.each([0, -1, 1.25, maxCentavos + 1])(
    "FIN-U04 rejeita %s na validação do servidor",
    (valorCentavos) => expect(entradaLancamento(hoje).safeParse({ ...dados, valorCentavos }).success).toBe(false),
  );

  it.each(["2026-12-02", "2026-02-30", "0000-01-01"])(
    "FIN-U05 não aceita data inválida ou futura %s",
    (data) => expect(entradaLancamento(hoje).safeParse({ ...dados, data }).success).toBe(false),
  );

  it("FIN-U06 aceita o filtro mensal e rejeita mês ou página inválidos", () => {
    expect(filtroSchema.parse({ mes: "2026-12", pagina: "2" })).toEqual({ mes: "2026-12", pagina: 2 });
    expect(filtroSchema.safeParse({ mes: "2026-13", pagina: "0" }).success).toBe(false);
  });
});
