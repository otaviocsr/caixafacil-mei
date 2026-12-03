import type { ResumoMei } from "./regras";

const percentualPt = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function apresentarPercentual(dados: Exclude<ResumoMei, { nivel: "SEM_CONFIGURACAO" }>) {
  const valor = percentualPt.format(dados.percentual);
  if ((dados.nivel === "NORMAL" && valor === "80,00") ||
      (dados.nivel === "ATENCAO" && valor === "100,00")) {
    return { visual: `< ${valor}%`, acessivel: `Menos de ${valor}%` };
  }
  if (dados.faturamentoCentavos > dados.limiteCentavos && valor === "100,00") {
    return { visual: `> ${valor}%`, acessivel: `Mais de ${valor}%` };
  }
  return { visual: `${valor}%`, acessivel: `${valor}%` };
}
