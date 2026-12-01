import { apiFinanceira, erroApi } from "@/lib/api-financeira";
import { getPrismaClient } from "@/lib/db";
import { baixarConta } from "@/modules/contas/service";
import { idSchema } from "@/modules/lancamentos/schemas";

export function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return apiFinanceira(request, async (usuarioId) => {
    const id = idSchema.safeParse((await params).id);
    if (!id.success) return erroApi(404, "NAO_ENCONTRADO", "Conta não encontrada.");
    const resultado = await baixarConta(getPrismaClient(), usuarioId, id.data);
    return Response.json(resultado, { status: resultado.criado ? 201 : 200 });
  });
}
