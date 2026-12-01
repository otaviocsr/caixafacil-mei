import { apiFinanceira, erroValidacao, lerJson } from "@/lib/api-financeira";
import { getPrismaClient } from "@/lib/db";
import { entradaLancamento, filtroSchema } from "@/modules/lancamentos/schemas";
import { criarLancamento, listarLancamentos } from "@/modules/lancamentos/service";

export function GET(request: Request) {
  return apiFinanceira(request, async (usuarioId) => {
    const filtros = filtroSchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
    if (!filtros.success) return erroValidacao(filtros.error);
    const lista = await getPrismaClient().$transaction(
      (tx) => listarLancamentos(tx, usuarioId, filtros.data),
      { isolationLevel: "RepeatableRead", maxWait: 10000 },
    );
    return Response.json(lista);
  });
}

export function POST(request: Request) {
  return apiFinanceira(request, async (usuarioId) => {
    const body = await lerJson(request);
    if (!body.ok) return body.resposta;
    const entrada = entradaLancamento().safeParse(body.dados);
    if (!entrada.success) return erroValidacao(entrada.error);
    return Response.json(await criarLancamento(getPrismaClient(), usuarioId, entrada.data), { status: 201 });
  });
}
