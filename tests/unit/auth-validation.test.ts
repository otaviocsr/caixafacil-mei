import { describe, expect, it } from "vitest";
import { cadastroSchema } from "../../src/modules/auth/schemas";
import { criarLimitadorLogin, enderecoCliente, origemPermitida } from "../../src/modules/auth/security";

const data = {
  nome: "Pessoa Teste",
  email: "pessoa@example.invalid",
  senha: "senha-ficticia",
  confirmarSenha: "senha-ficticia",
};

describe("Validação de cadastro e segurança", () => {
  it.each([
    ["AUTH-U01", "email", "email-invalido"],
    ["AUTH-U02", "senha", "curta"],
    ["AUTH-U03", "confirmarSenha", "outro-valor"],
    ["AUTH-U04", "senha", "á".repeat(37)],
    ["AUTH-U05", "nome", " "],
  ] as const)("%s rejeita entrada inválida em %s", (_id, field, value) => {
    const result = cadastroSchema.safeParse({ ...data, [field]: value });
    expect(result.success).toBe(false);
    expect(result.error?.flatten().fieldErrors[field]?.length).toBeGreaterThan(0);
  });

  it("AUTH-U06 exige Origin idêntico à origem configurada", () => {
    const authUrl = "https://app.example.invalid/";
    expect(origemPermitida(new Headers({ origin: "https://app.example.invalid" }), authUrl)).toBe(true);
    expect(origemPermitida(new Headers({ origin: "https://externo.example.invalid" }), authUrl)).toBe(false);
    expect(origemPermitida(new Headers(), authUrl)).toBe(false);
  });

  it("AUTH-U07 bloqueia após cinco tentativas por e-mail mesmo com outros IPs e libera depois da janela", () => {
    let now = 0;
    const allow = criarLimitadorLogin(() => now);
    for (let i = 0; i < 5; i++) expect(allow(data.email, `192.0.2.${i}`)).toBe(true);
    expect(allow(data.email, "192.0.2.99")).toBe(false);
    now += 15 * 60 * 1000;
    expect(allow(data.email, "192.0.2.99")).toBe(true);
  });

  it("AUTH-U08 limita o IP mesmo quando o e-mail muda", () => {
    const allow = criarLimitadorLogin(() => 0);
    for (let i = 0; i < 30; i++) expect(allow(`${i}@example.invalid`, "192.0.2.99")).toBe(true);
    expect(allow(data.email, "192.0.2.99")).toBe(false);
    expect(allow(data.email, "192.0.2.100")).toBe(true);
    expect(enderecoCliente(new Headers({ "x-forwarded-for": "192.0.2.1, 192.0.2.99" }), { AUTH_TRUST_PROXY: "true" }))
      .toBe("192.0.2.99");
  });

  it("AUTH-U12 só aceita IP de cabeçalho quando a origem do proxy é confiável", () => {
    const headers = new Headers({
      "x-forwarded-for": "192.0.2.99",
      "x-vercel-forwarded-for": "192.0.2.30",
    });
    expect(enderecoCliente(headers, {})).toBe("unknown");
    expect(enderecoCliente(headers, { VERCEL: "1" })).toBe("192.0.2.30");
    expect(enderecoCliente(headers, { AUTH_TRUST_PROXY: "true" })).toBe("192.0.2.99");
    expect(enderecoCliente(new Headers({ "x-forwarded-for": "inválido" }), { AUTH_TRUST_PROXY: "true" })).toBe("unknown");
  });

  it("AUTH-U13 aplica a janela do bloqueio por IP até o instante de expiração", () => {
    let agora = 0;
    const allow = criarLimitadorLogin(() => agora);
    for (let tentativa = 0; tentativa < 30; tentativa++) {
      expect(allow(`janela-${tentativa}@example.invalid`, "192.0.2.41")).toBe(true);
    }
    agora = 899999;
    expect(allow("outro@example.invalid", "192.0.2.41")).toBe(false);
    agora = 900000;
    expect(allow("outro@example.invalid", "192.0.2.41")).toBe(true);
  });
});
