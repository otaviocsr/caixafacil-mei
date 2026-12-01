import { afterEach, describe, expect, it, vi } from "vitest";
import { GET, POST } from "../../src/app/api/contas/route";
import { POST as baixa } from "../../src/app/api/contas/[id]/baixa/route";
import { entradaContaSchema, tipoLancamentoDaConta } from "../../src/modules/contas/schemas";

const { sessao, banco } = vi.hoisted(() => ({ sessao: vi.fn(), banco: vi.fn() }));
vi.mock("@/lib/session", () => ({ getAuthenticatedUserId: sessao }));
vi.mock("@/lib/db", () => ({ getPrismaClient: banco }));
afterEach(() => { vi.resetAllMocks(); vi.unstubAllEnvs(); });

const entrada = { tipo: "A_PAGAR", descricao: "Conta teste", valorCentavos: 100, vencimento: "2026-12-01", categoriaId: "cat" };
const url = "https://contas.example.invalid";
const contexto = { params: Promise.resolve({ id: "conta-teste" }) };

describe("Validação e segurança de contas", () => {
  it.each([0, -1, 1.1, 2_147_483_648])("CTA-U01 rejeita valor inválido %s", (valorCentavos) => {
    expect(entradaContaSchema.safeParse({ ...entrada, valorCentavos }).success).toBe(false);
  });

  it.each(["tipo", "descricao", "valorCentavos", "vencimento", "categoriaId"] as const)("CTA-U02 exige o campo %s", (campo) => {
    expect(entradaContaSchema.safeParse({ ...entrada, [campo]: undefined }).success).toBe(false);
  });

  it("CTA-U03 aceita vencimentos passados, presentes e futuros e rejeita dia inexistente", () => {
    for (const vencimento of ["2000-01-01", "2026-12-01", "2099-12-31"]) {
      expect(entradaContaSchema.safeParse({ ...entrada, vencimento }).success).toBe(true);
    }
    expect(entradaContaSchema.safeParse({ ...entrada, vencimento: "2026-02-30" }).success).toBe(false);
    expect(tipoLancamentoDaConta("A_PAGAR")).toBe("DESPESA");
    expect(tipoLancamentoDaConta("A_RECEBER")).toBe("RECEITA");
  });

  it.each([["GET", GET], ["POST", POST], ["POST", (r: Request) => baixa(r, contexto)]] as const)(
    "CTA-U04 %s protege o endpoint sem sessão", async (method, handler) => {
      sessao.mockResolvedValue(null);
      const response = await handler(new Request(url, { method }));
      expect(response.status).toBe(401);
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(banco).not.toHaveBeenCalled();
    },
  );

  it("CTA-U05 bloqueia escrita de origem externa", async () => {
    sessao.mockResolvedValue("titular");
    vi.stubEnv("AUTH_URL", url);
    const request = new Request(url, { method: "POST", headers: { origin: "https://externo.example.invalid" } });
    expect((await POST(request)).status).toBe(403);
    expect((await baixa(request, contexto)).status).toBe(403);
    expect(banco).not.toHaveBeenCalled();
  });

  it.each([true, false])("CTA-U06 retorna o código compatível com a criação de baixa: %s", async (criado) => {
    sessao.mockResolvedValue("titular");
    vi.stubEnv("AUTH_URL", url);
    banco.mockReturnValue({ $transaction: vi.fn().mockResolvedValue({ criado, lancamento: { id: "lancamento-teste" } }) });
    const response = await baixa(new Request(url, { method: "POST", headers: { origin: url } }), contexto);
    expect(response.status).toBe(criado ? 201 : 200);
    expect(await response.json()).toMatchObject({ criado, lancamento: { id: "lancamento-teste" } });
  });
});
