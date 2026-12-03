"use client";

import { useState, type FormEvent } from "react";
import { paraCentavos } from "@/lib/dinheiro";
import { tipoLancamentoDaConta, type TipoConta } from "@/modules/contas/schemas";
import type { CategoriaDTO } from "@/modules/lancamentos/schemas";
import { buscar, ErroResposta } from "../lancamentos/api";
import { controle } from "../lancamentos/formulario";

export function FormularioConta({ inicial, hoje, categorias, carregando, falhaCategorias, cancelar, salvo }: {
  inicial: TipoConta; hoje: string; categorias: CategoriaDTO[]; carregando: boolean; falhaCategorias: boolean;
  cancelar: () => void; salvo: (tipo: TipoConta) => void;
}) {
  const [tipo, setTipo] = useState(inicial);
  const [categoria, setCategoria] = useState("");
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
      await buscar("/api/contas", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipo, descricao: form.get("descricao"), valorCentavos, vencimento: form.get("vencimento"), categoriaId: categoria,
        }),
      });
      salvo(tipo);
    } catch (error) {
      setErro(error instanceof ErroResposta ? error : new ErroResposta("Não foi possível salvar. Tente novamente."));
    } finally {
      setPendente(false);
    }
  }

  function atributos(campo: string) {
    return { "aria-invalid": Boolean(erro?.campos[campo]), "aria-describedby": erro?.campos[campo] ? `conta-${campo}-erro` : undefined };
  }

  function mensagem(campo: string) {
    return erro?.campos[campo] && <span id={`conta-${campo}-erro`} className="text-sm text-red-800">{erro.campos[campo]}</span>;
  }

  return (
    <section className="mx-auto max-w-lg">
      <h1 className="text-2xl font-bold text-teal-950">Nova conta</h1>
      <form onSubmit={enviar} aria-busy={pendente} className="mt-5 space-y-4 rounded-xl border border-teal-100 bg-white p-4">
        {erro && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{erro.message}</p>}
        <label className="block text-sm font-semibold">Tipo
          <select value={tipo} className={controle} onChange={(event) => { setTipo(event.target.value as TipoConta); setCategoria(""); }}>
            <option value="A_PAGAR">A pagar</option><option value="A_RECEBER">A receber</option>
          </select>
        </label>
        <label className="block text-sm font-semibold">Descrição
          <input name="descricao" required maxLength={120} className={controle} {...atributos("descricao")} />
          {mensagem("descricao")}
        </label>
        <label className="block text-sm font-semibold">Valor em reais
          <input name="valor" inputMode="decimal" placeholder="0,00" required className={controle} {...atributos("valorCentavos")} />
          {mensagem("valorCentavos")}
        </label>
        <label className="block text-sm font-semibold">Vencimento
          <input name="vencimento" type="date" required defaultValue={hoje} className={controle} {...atributos("vencimento")} />
          {mensagem("vencimento")}
        </label>
        <label className="block text-sm font-semibold">Categoria
          <select value={categoria} onChange={(event) => setCategoria(event.target.value)} required disabled={carregando || falhaCategorias} className={controle} {...atributos("categoriaId")}>
            <option value="">{carregando ? "Carregando categorias…" : "Selecione uma categoria"}</option>
            {categorias.filter((item) => item.tipo === tipoLancamentoDaConta(tipo)).map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
          </select>
          {mensagem("categoriaId")}
        </label>
        {falhaCategorias && <p role="alert" className="text-sm text-red-800">Não foi possível carregar as categorias. Volte à lista e tente novamente.</p>}
        <div className="flex flex-wrap gap-3">
          <button disabled={pendente || carregando || falhaCategorias} className="min-h-11 rounded-lg bg-teal-800 px-4 font-semibold text-white disabled:opacity-60">{pendente ? "Salvando…" : "Salvar conta"}</button>
          <button type="button" onClick={cancelar} disabled={pendente} className="min-h-11 rounded-lg border border-teal-800 px-4 font-semibold text-teal-900">Cancelar</button>
        </div>
      </form>
    </section>
  );
}
