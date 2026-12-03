import { afterEach, expect, it, vi } from "vitest";
import { GET as categorias } from "../../src/app/api/categorias/route";
import { GET as listar, POST as criar } from "../../src/app/api/lancamentos/route";
import { DELETE as excluir, PUT as editar } from "../../src/app/api/lancamentos/[id]/route";
import { apiFinanceira } from "../../src/lib/api-financeira";

const { sessao, banco } = vi.hoisted(() => ({ sessao: vi.fn(), banco: vi.fn() }));
vi.mock("@/lib/session", () => ({ getAuthenticatedUserId: sessao }));
vi.mock("@/lib/db", () => ({ getPrismaClient: banco }));

afterEach(() => { vi.resetAllMocks(); vi.unstubAllEnvs(); });

const origem = "https://financeiro.example.invalid";
const contexto = { params: Promise.resolve({ id: "lancamento-ficticio" }) };

it.each([
  ["GET", categorias], ["GET", listar], ["POST", criar],
  ["PUT", (request: Request) => editar(request, contexto)],
  ["DELETE", (request: Request) => excluir(request, contexto)],
] as const)("FIN-U07 %s rejeita operação sem sessão", async (method, handler) => {
  sessao.mockResolvedValue(null);
  const resposta = await handler(new Request(origem, { method }));
  expect(resposta.status).toBe(401);
  expect(banco).not.toHaveBeenCalled();
});

it("FIN-U08 rejeita escrita de origem externa antes de consultar o banco", async () => {
  sessao.mockResolvedValue("usuario-teste");
  vi.stubEnv("AUTH_URL", origem);
  const resposta = await criar(new Request(origem, {
    method: "POST", headers: { origin: "https://externo.example.invalid" },
  }));
  expect(resposta.status).toBe(403);
  expect(banco).not.toHaveBeenCalled();
});

it("FIN-U09 fornece somente a identidade da sessão e desabilita cache HTTP", async () => {
  sessao.mockResolvedValue("usuario-teste");
  const request = new Request(`${origem}/api/lancamentos?usuarioId=outro`);
  const resposta = await apiFinanceira(request, async (id) => Response.json({ id }));
  expect(await resposta.json()).toEqual({ id: "usuario-teste" });
  expect(resposta.headers.get("cache-control")).toBe("no-store");
});
