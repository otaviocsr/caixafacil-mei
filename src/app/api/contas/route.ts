import { apiFinanceira, erroValidacao, lerJson } from "@/lib/api-financeira";
import { getPrismaClient } from "@/lib/db";
import { entradaContaSchema, filtroContaSchema } from "@/modules/contas/schemas";
import { criarConta, listarContas } from "@/modules/contas/service";

export function GET(request: Request) {
  return apiFinanceira(request, async (usuarioId) => {
    const filtro = filtroContaSchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
    if (!filtro.success) return erroValidacao(filtro.error);
    const lista = await getPrismaClient().$transaction((tx) => listarContas(tx, usuarioId, filtro.data), {
      isolationLevel: "RepeatableRead", maxWait: 10000,
    });
    return Response.json(lista);
  });
}

export function POST(request: Request) {
  return apiFinanceira(request, async (usuarioId) => {
    const body = await lerJson(request);
    if (!body.ok) return body.resposta;
    const entrada = entradaContaSchema.safeParse(body.dados);
    if (!entrada.success) return erroValidacao(entrada.error);
    return Response.json(await criarConta(getPrismaClient(), usuarioId, entrada.data), { status: 201 });
  });
}
