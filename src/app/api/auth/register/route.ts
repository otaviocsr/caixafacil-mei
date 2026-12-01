import { registrar } from "@/modules/auth/register";
import { origemPermitida } from "@/modules/auth/security";

export async function POST(request: Request) {
  if (!origemPermitida(request.headers)) {
    return Response.json({ erro: "Origem não autorizada." }, { status: 403 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ erro: "Envie um corpo JSON válido." }, { status: 400 });
  }
  const result = await registrar(body);
  if (result.status === 201) {
    return Response.json({ ...result.user, autenticado: result.authenticated }, { status: 201 });
  }
  return Response.json({
    erro: { mensagem: result.message, campos: "fields" in result ? result.fields : undefined },
  }, { status: result.status });
}
