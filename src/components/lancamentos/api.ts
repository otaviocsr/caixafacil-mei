export class ErroResposta extends Error {
  constructor(message: string, public campos: Record<string, string> = {}) {
    super(message);
  }
}

export async function buscar<T>(url: string, init?: RequestInit): Promise<T> {
  const resposta = await fetch(url, init);
  if (!resposta.ok) {
    const dados = await resposta.json().catch(() => null);
    throw new ErroResposta(dados?.erro?.mensagem ?? "Não foi possível concluir a operação.", dados?.erro?.campos);
  }
  return resposta.status === 204 ? undefined as T : resposta.json();
}
