import { apiFinanceira, erroApi, erroValidacao, lerJson } from "@/lib/api-financeira";
import { getPrismaClient } from "@/lib/db";
import { entradaLancamento, idSchema } from "@/modules/lancamentos/schemas";
import { editarLancamento, excluirLancamento } from "@/modules/lancamentos/service";

type Context = { params: Promise<{ id: string }> };

export function PUT(request: Request, { params }: Context) {
  return apiFinanceira(request, async (usuarioId) => {
    const id = idSchema.safeParse((await params).id);
    if (!id.success) return erroApi(404, "NAO_ENCONTRADO", "Lançamento não encontrado.");
    const body = await lerJson(request);
    if (!body.ok) return body.resposta;
    const entrada = entradaLancamento().safeParse(body.dados);
    if (!entrada.success) return erroValidacao(entrada.error);
    return Response.json(await editarLancamento(getPrismaClient(), usuarioId, id.data, entrada.data));
  });
}

export function DELETE(request: Request, { params }: Context) {
  return apiFinanceira(request, async (usuarioId) => {
    const id = idSchema.safeParse((await params).id);
    if (!id.success) return erroApi(404, "NAO_ENCONTRADO", "Lançamento não encontrado.");
    await excluirLancamento(getPrismaClient(), usuarioId, id.data);
    return new Response(null, { status: 204 });
  });
}
