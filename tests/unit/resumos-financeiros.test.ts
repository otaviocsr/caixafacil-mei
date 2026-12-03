import { afterEach, describe, expect, it, vi } from "vitest";
import { GET as dashboard } from "../../src/app/api/dashboard/route";
import { GET as mei } from "../../src/app/api/mei/limite/route";
import { intervaloAno, intervaloMes } from "../../src/lib/datas";
import { calcularSaldo } from "../../src/modules/dashboard/regras";
import { limiteDoAno } from "../../src/modules/mei/config";
import { calcularLimite } from "../../src/modules/mei/regras";

const { sessao, banco } = vi.hoisted(() => ({ sessao: vi.fn(), banco: vi.fn() }));
vi.mock("@/lib/session", () => ({ getAuthenticatedUserId: sessao }));
vi.mock("@/lib/db", () => ({ getPrismaClient: banco }));
afterEach(() => vi.resetAllMocks());

const limite2026 = 8_100_000;

describe("Resumo mensal e limite anual", () => {
  it.each([[300, 200, 100], [200, 300, -100], [100, 100, 0]])(
    "RES-U01 calcula o saldo de %i em receitas e %i em despesas",
    (receitas, despesas, saldo) => expect(calcularSaldo(receitas, despesas)).toBe(saldo),
  );

  it("RES-U02 delimita dezembro e o ano sem incluir o início de janeiro", () => {
    expect(intervaloMes("2026-12").lt.toISOString()).toBe("2027-01-01T00:00:00.000Z");
    expect(intervaloAno("2026").lt).toEqual(intervaloMes("2027-01").gte);
  });

  it.each([
    [6_479_999, "NORMAL", 1_620_001],
    [6_480_000, "ATENCAO", 1_620_000],
    [8_099_999, "ATENCAO", 1],
    [8_100_000, "CRITICO", 0],
    [8_100_001, "CRITICO", 0],
  ])("RES-U03 classifica %i centavos e respeita o restante mínimo", (faturamento, nivel, restanteCentavos) => {
    expect(calcularLimite(faturamento, limite2026)).toMatchObject({ nivel, restanteCentavos });
  });

  it("RES-U04 preserva o percentual inclusive acima de 100%", () => {
    expect(calcularLimite(6_479_999, limite2026).percentual).toBeLessThan(80);
    expect(calcularLimite(6_480_000, limite2026).percentual).toBe(80);
    expect(calcularLimite(8_099_999, limite2026).percentual).toBeLessThan(100);
    expect(calcularLimite(8_100_000, limite2026).percentual).toBe(100);
    expect(calcularLimite(8_100_001, limite2026).percentual).toBeGreaterThan(100);
  });

  it("RES-U05 lê limites por ano e não reaproveita o limite de outro período", () => {
    const ficticio = '{"2030":12345}';
    expect(limiteDoAno("2026", ficticio)).toBe(limite2026);
    expect(limiteDoAno("2030", ficticio)).toBe(12345);
    expect(limiteDoAno("2031", ficticio)).toBeNull();
    expect(calcularLimite(500, null)).toEqual({
      faturamentoCentavos: 500, limiteCentavos: null, restanteCentavos: null, percentual: null, nivel: "SEM_CONFIGURACAO",
    });
    expect(() => limiteDoAno("2030", '{"2030":-1}')).toThrow();
  });

  const origem = "https://resumo.example.invalid";
  it.each([["/api/dashboard", dashboard], ["/api/mei/limite", mei]] as const)(
    "RES-U06 %s rejeita acesso sem autenticação",
    async (path, handler) => {
      sessao.mockResolvedValue(null);
      const resposta = await handler(new Request(origem + path));
      expect(resposta.status).toBe(401);
      expect(resposta.headers.get("cache-control")).toBe("no-store");
      expect(banco).not.toHaveBeenCalled();
    },
  );

  it.each([["/api/dashboard?mes=2026-13", dashboard], ["/api/mei/limite?ano=0000", mei]] as const)(
    "RES-U07 %s rejeita parâmetro inválido",
    async (path, handler) => {
      sessao.mockResolvedValue("usuario-ficticio");
      expect((await handler(new Request(origem + path))).status).toBe(422);
      expect(banco).not.toHaveBeenCalled();
    },
  );
});
