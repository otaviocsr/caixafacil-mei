const formatter = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit",
});

export function diaAtual(agora = new Date()) {
  const campos = Object.fromEntries(formatter.formatToParts(agora).map(({ type, value }) => [type, value]));
  return `${campos.year}-${campos.month}-${campos.day}`;
}

export function dataCivil(valor: string) {
  return new Date(`${valor}T00:00:00.000Z`);
}

export function intervaloMes(mes: string) {
  const gte = dataCivil(`${mes}-01`);
  const lt = new Date(gte);
  lt.setUTCMonth(lt.getUTCMonth() + 1);
  return { gte, lt };
}

export function intervaloAno(ano: string) {
  const gte = dataCivil(`${ano}-01-01`);
  const lt = new Date(gte);
  lt.setUTCFullYear(lt.getUTCFullYear() + 1);
  return { gte, lt };
}

export function dataValida(valor: string) {
  const data = dataCivil(valor);
  return !valor.startsWith("0000") && Number.isFinite(data.getTime()) && data.toISOString().slice(0, 10) === valor;
}

export function exibirDia(valor: string) {
  const [ano, mes, dia] = valor.split("-");
  return `${dia}/${mes}/${ano}`;
}
