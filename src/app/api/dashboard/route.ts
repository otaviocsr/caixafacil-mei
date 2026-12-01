import { apiFinanceira, erroValidacao } from "@/lib/api-financeira";
import { diaAtual } from "@/lib/datas";
import { getPrismaClient } from "@/lib/db";
import { mesSchema } from "@/lib/periodos";
import { resumirDashboard } from "@/modules/dashboard/service";

export function GET(request: Request) {
  return apiFinanceira(request, async (usuarioId) => {
    const hoje = diaAtual();
    const mes = mesSchema.safeParse(new URL(request.url).searchParams.get("mes") ?? hoje.slice(0, 7));
    if (!mes.success) return erroValidacao(mes.error);
    const dados = await getPrismaClient().$transaction(
      (tx) => resumirDashboard(tx, usuarioId, mes.data, hoje.slice(0, 4)),
      { isolationLevel: "RepeatableRead", maxWait: 10000 },
    );
    return Response.json(dados);
  });
}
