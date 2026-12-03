"use client";

import { useState, type FormEvent } from "react";
import { formatarCentavos, paraCentavos } from "@/lib/dinheiro";
import type { CategoriaDTO, LancamentoDTO, Tipo } from "@/modules/lancamentos/schemas";
import { buscar, ErroResposta } from "./api";

export const controle = "min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3 py-2 text-base text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700";

export function Formulario({
  registro, inicial, hoje, categorias, busy, indisponivel, fechar, salvar,
}: {
  registro?: LancamentoDTO; inicial: Tipo; hoje: string; categorias: CategoriaDTO[]; busy: boolean;
  indisponivel: boolean; fechar: () => void; salvar: (mensagem: string) => void;
}) {
  const [tipo, setTipo] = useState(registro?.tipo ?? inicial);
  const [categoria, setCategoria] = useState(registro?.categoriaId ?? "");
  const [pendente, setPendente] = useState(false);
  const [erro, setErro] = useState<ErroResposta>();

  async function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pendente) return;
    const form = new FormData(event.currentTarget);
    const valorCentavos = paraCentavos(String(form.get("valor") ?? ""));
    if (valorCentavos === null) {
      const mensagem = "Informe um valor maior que zero, com até duas casas decimais.";
      setErro(new ErroResposta(mensagem, { valorCentavos: mensagem }));
      return;
    }
    setErro(undefined);
    setPendente(true);
    try {
      await buscar(registro ? `/api/lancamentos/${encodeURIComponent(registro.id)}` : "/api/lancamentos", {
        method: registro ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipo, valorCentavos, data: form.get("data"), categoriaId: categoria, descricao: form.get("descricao") }),
      });
      salvar(registro ? "Lançamento atualizado." : tipo === "RECEITA" ? "Receita registrada." : "Despesa registrada.");
    } catch (error) {
      setErro(error instanceof ErroResposta ? error : new ErroResposta("Não foi possível salvar. Tente novamente."));
    } finally {
      setPendente(false);
    }
  }

  function campo(nome: string) {
    return { "aria-invalid": Boolean(erro?.campos[nome]), "aria-describedby": erro?.campos[nome] ? `${nome}-erro` : undefined };
  }
  function mensagem(nome: string) {
    return erro?.campos[nome] && <span id={`${nome}-erro`} className="text-sm text-red-800">{erro.campos[nome]}</span>;
  }

  return (
    <section className="mx-auto max-w-lg">
      <h1 className="text-2xl font-bold text-teal-950">{registro ? "Editar lançamento" : tipo === "RECEITA" ? "Nova receita" : "Nova despesa"}</h1>
      <form onSubmit={enviar} aria-busy={pendente} className="mt-5 space-y-4 rounded-xl border border-teal-100 bg-white p-4">
        {erro && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{erro.message}</p>}
        <fieldset>
          <legend className="mb-1 text-sm font-semibold">Tipo</legend>
          <div className="grid grid-cols-2 gap-2">
            {(["RECEITA", "DESPESA"] as const).map((valor) => (
              <label key={valor} className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm ${tipo === valor ? "border-teal-700 bg-teal-50 font-semibold" : "border-slate-300"}`}>
                <input type="radio" name="tipo" value={valor} checked={tipo === valor} onChange={() => { setTipo(valor); setCategoria(""); }} />
                {valor === "RECEITA" ? "Receita" : "Despesa"}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block text-sm font-semibold">Valor em reais
          <input name="valor" inputMode="decimal" placeholder="0,00" defaultValue={registro ? formatarCentavos(registro.valorCentavos) : ""} required className={controle} {...campo("valorCentavos")} />
          {mensagem("valorCentavos")}
        </label>
        <label className="block text-sm font-semibold">Data
          <input name="data" type="date" max={hoje} defaultValue={registro?.data ?? hoje} required className={controle} {...campo("data")} />
          {mensagem("data")}
        </label>
        <label className="block text-sm font-semibold">Categoria
          <select name="categoriaId" required value={categoria} onChange={(event) => setCategoria(event.target.value)} disabled={busy || indisponivel} className={controle} {...campo("categoriaId")}>
            <option value="">{busy ? "Carregando categorias…" : "Selecione uma categoria"}</option>
            {categorias.filter((item) => item.tipo === tipo).map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
          </select>
          {mensagem("categoriaId")}
        </label>
        {indisponivel && <p role="alert" className="text-sm text-red-800">Não foi possível carregar as categorias. Volte à lista para tentar novamente.</p>}
        <label className="block text-sm font-semibold">Descrição (opcional)
          <input name="descricao" maxLength={120} defaultValue={registro?.descricao ?? ""} className={controle} {...campo("descricao")} />
          {mensagem("descricao")}
        </label>
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">Para valores futuros, use Contas a pagar e a receber.</p>
        <div className="flex flex-wrap gap-3">
          <button disabled={pendente || busy || indisponivel} className="min-h-11 rounded-lg bg-teal-800 px-4 font-semibold text-white disabled:opacity-60">{pendente ? "Salvando…" : "Salvar"}</button>
          <button type="button" onClick={fechar} disabled={pendente} className="min-h-11 rounded-lg border border-teal-800 px-4 font-semibold text-teal-900">Cancelar</button>
        </div>
      </form>
    </section>
  );
}
