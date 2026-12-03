import { apiFinanceira, erroValidacao } from "@/lib/api-financeira";
import { getPrismaClient } from "@/lib/db";
import { categoriasPadrao } from "@/modules/categorias/repository";
import { tipoSchema } from "@/modules/lancamentos/schemas";

export function GET(request: Request) {
  return apiFinanceira(request, async () => {
    const tipo = tipoSchema.optional().safeParse(new URL(request.url).searchParams.get("tipo") ?? undefined);
    if (!tipo.success) return erroValidacao(tipo.error);
    return Response.json(await categoriasPadrao(getPrismaClient(), tipo.data));
  });
}
