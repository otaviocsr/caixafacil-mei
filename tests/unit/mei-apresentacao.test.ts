import { expect, it } from "vitest";
import { apresentarPercentual } from "../../src/modules/mei/apresentacao";
import { calcularLimite } from "../../src/modules/mei/regras";

it.each([
  [0, "0,00%", "0,00%"],
  [6_479_999, "< 80,00%", "Menos de 80,00%"],
  [6_480_000, "80,00%", "80,00%"],
  [8_099_999, "< 100,00%", "Menos de 100,00%"],
  [8_100_000, "100,00%", "100,00%"],
  [8_100_001, "> 100,00%", "Mais de 100,00%"],
  [9_784_999, "120,80%", "120,80%"],
])("QA-U01 apresenta %i centavos sem ambiguidade", (centavos, visual, acessivel) => {
  const resumo = calcularLimite(centavos, 8_100_000);
  if (resumo.nivel === "SEM_CONFIGURACAO") throw new Error("Limite de teste ausente.");
  expect(apresentarPercentual({ ano: "2026", ...resumo })).toEqual({ visual, acessivel });
});
