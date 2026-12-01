export function chaveResumoFinanceiro(chave: unknown) {
  return typeof chave === "string" && (chave.startsWith("/api/dashboard?") || chave.startsWith("/api/mei/limite?"));
}
