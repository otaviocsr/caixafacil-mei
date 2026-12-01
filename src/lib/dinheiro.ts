export const maxCentavos = 2_147_483_647;

export function paraCentavos(entrada: string): number | null {
  const valor = entrada.trim().replace(/^R\$\s*/, "");
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(valor)) return null;
  const [reais, fracao = ""] = valor.split(",");
  const centavos = Number(reais.replaceAll(".", "") + fracao.padEnd(2, "0"));
  return centavos > 0 && centavos <= maxCentavos ? centavos : null;
}

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function formatarCentavos(centavos: number) {
  return moeda.format(centavos / 100);
}
