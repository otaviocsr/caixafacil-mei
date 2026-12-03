import { apiFinanceira, erroValidacao } from "@/lib/api-financeira";
import { diaAtual } from "@/lib/datas";
import { getPrismaClient } from "@/lib/db";
import { anoSchema } from "@/lib/periodos";
import { resumirMei } from "@/modules/mei/service";

export function GET(request: Request) {
  return apiFinanceira(request, async (usuarioId) => {
    const ano = anoSchema.safeParse(new URL(request.url).searchParams.get("ano") ?? diaAtual().slice(0, 4));
    if (!ano.success) return erroValidacao(ano.error);
    return Response.json(await resumirMei(getPrismaClient(), usuarioId, ano.data));
  });
}
