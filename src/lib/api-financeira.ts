import type { ZodError } from "zod";
import { origemPermitida } from "../modules/auth/security";
import { ErroLancamento } from "../modules/lancamentos/service";
import { getAuthenticatedUserId } from "./session";

export function erroApi(status: number, codigo: string, mensagem: string, campos?: object) {
  return Response.json({ erro: { codigo, mensagem, campos } }, { status, headers: { "Cache-Control": "no-store" } });
}

export function erroValidacao(error: ZodError) {
  const campos = Object.fromEntries(error.issues.map((issue) => [issue.path.join("."), issue.message]));
  return erroApi(422, "VALIDACAO", "Confira os campos informados.", campos);
}

export async function apiFinanceira(request: Request, acao: (usuarioId: string) => Promise<Response>) {
  try {
    const usuarioId = await getAuthenticatedUserId();
    if (!usuarioId) return erroApi(401, "SESSAO", "Entre para continuar.");
    if (request.method !== "GET" && !origemPermitida(request.headers)) {
      return erroApi(403, "ORIGEM", "Origem não autorizada.");
    }
    const resposta = await acao(usuarioId);
    resposta.headers.set("Cache-Control", "no-store");
    return resposta;
  } catch (error) {
    if (error instanceof ErroLancamento) {
      const codigo = error.status === 404 ? "NAO_ENCONTRADO" : error.status === 409 ? "VINCULADO" : "VALIDACAO";
      return erroApi(error.status, codigo, error.message, error.campo ? { [error.campo]: error.message } : undefined);
    }
    return erroApi(500, "INTERNO", "Não foi possível concluir a operação. Tente novamente.");
  }
}

export async function lerJson(request: Request) {
  try {
    return { ok: true, dados: await request.json() as unknown } as const;
  } catch {
    return { ok: false, resposta: erroApi(400, "JSON", "Envie um corpo JSON válido.") } as const;
  }
}
