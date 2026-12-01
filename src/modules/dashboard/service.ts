import type { Prisma } from "../../generated/prisma/client";
import { intervaloMes } from "../../lib/datas";
import { buscarProximasContas } from "../contas/repository";
import { agruparLancamentos } from "../lancamentos/repository";
import { resumirMei } from "../mei/service";
import { calcularSaldo } from "./regras";

export async function resumirDashboard(db: Prisma.TransactionClient, usuarioId: string, mes: string, anoAtual: string) {
  const grupos = await agruparLancamentos(db, { usuarioId, data: intervaloMes(mes) });
  const receitasCentavos = grupos.find((grupo) => grupo.tipo === "RECEITA")?._sum.valorCentavos ?? 0;
  const despesasCentavos = grupos.find((grupo) => grupo.tipo === "DESPESA")?._sum.valorCentavos ?? 0;
  const contas = await buscarProximasContas(db, usuarioId);
  const mei = await resumirMei(db, usuarioId, anoAtual);
  return {
    mes, receitasCentavos, despesasCentavos, saldoCentavos: calcularSaldo(receitasCentavos, despesasCentavos),
    movimentacoes: grupos.reduce((total, grupo) => total + grupo._count, 0),
    proximasContas: contas.map((conta) => ({ ...conta, vencimento: conta.vencimento.toISOString().slice(0, 10) })),
    mei,
  };
}

export type ResumoDashboard = Awaited<ReturnType<typeof resumirDashboard>>;
