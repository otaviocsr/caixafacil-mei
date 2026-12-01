export function calcularLimite(faturamentoCentavos: number, limiteCentavos: number | null) {
  if (limiteCentavos === null) {
    return {
      faturamentoCentavos, limiteCentavos, restanteCentavos: null,
      percentual: null, nivel: "SEM_CONFIGURACAO",
    } as const;
  }

  const faturamento = BigInt(faturamentoCentavos);
  const limite = BigInt(limiteCentavos);
  const nivel = faturamento >= limite ? "CRITICO" : faturamento * 5n >= limite * 4n ? "ATENCAO" : "NORMAL";
  return {
    faturamentoCentavos, limiteCentavos, restanteCentavos: Math.max(0, limiteCentavos - faturamentoCentavos),
    percentual: (faturamentoCentavos / limiteCentavos) * 100, nivel,
  } as const;
}

export type ResumoMei = ReturnType<typeof calcularLimite> & { ano: string };
