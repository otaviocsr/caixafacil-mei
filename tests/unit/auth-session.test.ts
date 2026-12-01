import { afterEach, expect, it, vi } from "vitest";
import { getAuthenticatedUserId, requireAuthenticatedUser } from "../../src/lib/session";

const { auth, redirect } = vi.hoisted(() => ({
  auth: vi.fn(),
  redirect: vi.fn((path: string) => { throw new Error(`redirect:${path}`); }),
}));

vi.mock("../../src/lib/auth", () => ({ auth }));
vi.mock("next/navigation", () => ({ redirect }));

afterEach(() => vi.clearAllMocks());

it("AUTH-U09 bloqueia acesso sem sessão e redireciona ao login", async () => {
  auth.mockResolvedValue(null);
  await expect(getAuthenticatedUserId()).resolves.toBeNull();
  await expect(requireAuthenticatedUser()).rejects.toThrow("redirect:/login");
  expect(redirect).toHaveBeenCalledWith("/login");
});

it("AUTH-U10 usa o identificador da sessão autenticada", async () => {
  auth.mockResolvedValue({ user: { id: "usuario-ficticio", name: "Pessoa Teste" } });
  await expect(getAuthenticatedUserId()).resolves.toBe("usuario-ficticio");
  await expect(requireAuthenticatedUser()).resolves.toEqual({ id: "usuario-ficticio", name: "Pessoa Teste" });
});

it("AUTH-U11 rejeita sessão sem identificador", async () => {
  auth.mockResolvedValue({ user: { name: "Pessoa Teste" } });
  await expect(getAuthenticatedUserId()).resolves.toBeNull();
});
