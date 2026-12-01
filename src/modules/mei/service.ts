import type { Prisma } from "../../generated/prisma/client";
import { faturamentoAnual } from "../lancamentos/repository";
import { limiteDoAno } from "./config";
import { calcularLimite, type ResumoMei } from "./regras";

export async function resumirMei(db: Prisma.TransactionClient, usuarioId: string, ano: string): Promise<ResumoMei> {
  const { _sum } = await faturamentoAnual(db, usuarioId, ano);
  return { ano, ...calcularLimite(_sum.valorCentavos ?? 0, limiteDoAno(ano)) };
}
