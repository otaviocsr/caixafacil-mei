import { z } from "zod";
import { anoSchema } from "../../lib/periodos";

const limitesDocumentados: Readonly<Record<string, number>> = Object.freeze({ "2026": 8_100_000 });
const limitesSchema = z.record(anoSchema, z.number().int().positive().max(Number.MAX_SAFE_INTEGER));

export function limiteDoAno(ano: string, configuracao = process.env.MEI_LIMITES_ANUAIS_CENTAVOS): number | null {
  if (!configuracao?.trim()) return limitesDocumentados[ano] ?? null;
  const limites = limitesSchema.parse(JSON.parse(configuracao));
  return limites[ano] ?? limitesDocumentados[ano] ?? null;
}
