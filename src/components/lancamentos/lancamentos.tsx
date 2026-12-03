"use client";

import { useEffect, useRef, useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import { exibirDia } from "@/lib/datas";
import { formatarCentavos } from "@/lib/dinheiro";
import type { CategoriaDTO, LancamentoDTO, ListaLancamentos, Tipo } from "@/modules/lancamentos/schemas";
import { buscar } from "./api";
import { controle, Formulario } from "./formulario";
import { chaveResumoFinanceiro } from "../ui/cache-financeiro";

type Edicao = { tipo: Tipo; registro?: LancamentoDTO };
const rota = "/api/lancamentos";

function Confirmacao({ registro, fechar, excluir, pendente, erro }: {
  registro: LancamentoDTO; fechar: () => void; excluir: () => void; pendente: boolean; erro?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog ref={dialog} aria-labelledby="confirmacao-titulo"
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl bg-white p-5 text-teal-950 shadow-xl backdrop:bg-black/45"
      onCancel={(event) => { event.preventDefault(); if (!pendente) fechar(); }}>
      <h2 id="confirmacao-titulo" className="text-lg font-bold">Excluir lançamento?</h2>
      <p className="mt-2 text-sm text-slate-700">{registro.descricao || registro.categoria.nome} ({formatarCentavos(registro.valorCentavos)}) será removido permanentemente.</p>
      {erro && <p role="alert" className="mt-2 text-sm text-red-800">{erro}</p>}
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={fechar} disabled={pendente} className="min-h-11 rounded-lg border border-teal-800 px-4 font-semibold">Cancelar</button>
        <button type="button" onClick={excluir} disabled={pendente} className="min-h-11 rounded-lg bg-red-800 px-4 font-semibold text-white disabled:opacity-60">{pendente ? "Excluindo…" : "Excluir"}</button>
      </div>
    </dialog>
  );
}

export function Lancamentos({ hoje, novo }: { hoje: string; novo?: Tipo }) {
  const [mes, setMes] = useState(hoje.slice(0, 7));
  const [tipo, setTipo] = useState("");
  const [categoria, setCategoria] = useState("");
  const [pagina, setPagina] = useState(1);
  const [edicao, setEdicao] = useState<Edicao | undefined>(novo ? { tipo: novo } : undefined);
  const [alvo, setAlvo] = useState<LancamentoDTO>();
  const [excluindo, setExcluindo] = useState(false);
  const [erroExclusao, setErroExclusao] = useState<string>();
  const [aviso, setAviso] = useState<string>();
  const [filtroInvalido, setFiltroInvalido] = useState(false);
  const { mutate } = useSWRConfig();

  const query = new URLSearchParams({ mes, pagina: String(pagina) });
  if (tipo) query.set("tipo", tipo);
  if (categoria) query.set("categoriaId", categoria);
  const lista = useSWR<ListaLancamentos>(`${rota}?${query}`, buscar, { shouldRetryOnError: false });
  const categorias = useSWR<CategoriaDTO[]>("/api/categorias", buscar, { shouldRetryOnError: false });
  const opcoes = categorias.data ?? [];

  function confirmarAlteracao(mensagem: string) {
    setEdicao(undefined);
    setAlvo(undefined);
    setAviso(mensagem);
    void mutate((key) => typeof key === "string" && key.startsWith(`${rota}?`), undefined, { revalidate: true });
    void mutate(chaveResumoFinanceiro, undefined, { revalidate: true });
  }

  async function excluir() {
    if (!alvo || excluindo) return;
    setExcluindo(true);
    setErroExclusao(undefined);
    try {
      await buscar(`${rota}/${encodeURIComponent(alvo.id)}`, { method: "DELETE" });
      confirmarAlteracao("Lançamento excluído.");
    } catch (error) {
      setErroExclusao(error instanceof Error ? error.message : "Não foi possível excluir. Tente novamente.");
    } finally {
      setExcluindo(false);
    }
  }

  if (edicao) return (
    <Formulario registro={edicao.registro} inicial={edicao.tipo} hoje={hoje} categorias={opcoes}
      busy={categorias.isLoading} indisponivel={Boolean(categorias.error)}
      fechar={() => setEdicao(undefined)} salvar={confirmarAlteracao} />
  );

  const dados = lista.data;
  return (
    <section>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-teal-950">Lançamentos</h1>
          <p className="mt-1 text-sm text-slate-700">Suas receitas e despesas</p>
        </div>
        <button type="button" onClick={() => { setAviso(undefined); setEdicao({ tipo: "RECEITA" }); }} className="min-h-11 rounded-lg bg-teal-800 px-4 font-semibold text-white">+ Novo lançamento</button>
      </header>
      {aviso && <p role="status" className="mt-4 rounded-lg bg-teal-100 p-3 text-sm text-teal-950">{aviso}</p>}
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <label className="min-w-0 text-sm font-semibold">Mês
          <input type="month" value={mes} required className={controle}
            onChange={(event) => {
              const valor = event.target.value;
              setFiltroInvalido(!/^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(valor));
              if (/^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(valor)) { setMes(valor); setPagina(1); }
            }} />
        </label>
        <label className="min-w-0 text-sm font-semibold">Tipo
          <select value={tipo} className={controle} onChange={(event) => { setTipo(event.target.value); setCategoria(""); setPagina(1); }}>
            <option value="">Todos</option><option value="RECEITA">Receitas</option><option value="DESPESA">Despesas</option>
          </select>
        </label>
        <label className="min-w-0 text-sm font-semibold">Categoria
          <select value={categoria} className={controle} disabled={categorias.isLoading || Boolean(categorias.error)}
            onChange={(event) => { setCategoria(event.target.value); setPagina(1); }}>
            <option value="">Todas</option>
            {opcoes.filter((item) => !tipo || item.tipo === tipo).map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
          </select>
        </label>
      </div>
      {filtroInvalido && <p role="alert" className="mt-2 text-sm text-red-800">Informe um mês válido. O filtro anterior foi mantido.</p>}
      {categorias.error && <p role="alert" className="mt-3 text-sm text-red-800">Não foi possível carregar as categorias. <button onClick={() => void categorias.mutate()} className="underline">Tentar novamente</button></p>}
      {lista.isLoading && <p role="status" className="mt-6">Carregando lançamentos…</p>}
      {lista.error && <p role="alert" className="mt-6 text-red-800">Não foi possível carregar os lançamentos. <button onClick={() => void lista.mutate()} className="underline">Tentar novamente</button></p>}
      {dados && !lista.error && (
        <>
          <div className="mt-5 grid grid-cols-2 gap-2 sm:gap-3">
            <div className="min-w-0 rounded-xl border border-teal-100 bg-white p-3"><h2 className="text-sm font-semibold">Receitas</h2><p className="mt-1 break-words font-bold text-emerald-800">+ {formatarCentavos(dados.totais.receitas)}</p></div>
            <div className="min-w-0 rounded-xl border border-teal-100 bg-white p-3"><h2 className="text-sm font-semibold">Despesas</h2><p className="mt-1 break-words font-bold text-red-800">− {formatarCentavos(dados.totais.despesas)}</p></div>
          </div>
          {dados.itens.length === 0
            ? <p className="mt-6 rounded-xl border border-teal-100 bg-white p-4 text-slate-700">Nenhum lançamento corresponde a estes filtros.</p>
            : <ul className="mt-5 divide-y divide-teal-100 rounded-xl border border-teal-100 bg-white">
              {dados.itens.map((registro) => (
                <li key={registro.id} className="grid gap-x-4 gap-y-1 p-4 sm:grid-cols-[minmax(0,1fr)_auto]">
                  <div className="min-w-0">
                    <p className="break-words font-semibold">{registro.descricao || registro.categoria.nome}</p>
                    <p className="text-sm text-slate-700">{exibirDia(registro.data)} · {registro.categoria.nome}</p>
                  </div>
                  <p className={`break-words text-sm font-semibold sm:text-right ${registro.tipo === "RECEITA" ? "text-emerald-800" : "text-red-800"}`}>
                    {registro.tipo === "RECEITA" ? "Receita +" : "Despesa −"} {formatarCentavos(registro.valorCentavos)}
                  </p>
                  {registro.contaId ? <p className="text-sm text-slate-700">Vinculado a uma conta</p> :
                    <div className="flex flex-wrap gap-2 sm:col-span-2">
                      <button type="button" className="min-h-11 rounded-lg px-2 text-sm font-semibold text-teal-800 hover:bg-teal-50"
                        onClick={() => { setAviso(undefined); setEdicao({ tipo: registro.tipo, registro }); }}>Editar</button>
                      <button type="button" className="min-h-11 rounded-lg px-2 text-sm font-semibold text-red-800 hover:bg-red-50"
                        onClick={() => { setErroExclusao(undefined); setAlvo(registro); }}>Excluir</button>
                    </div>}
                </li>
              ))}
            </ul>}
          {dados.totalPaginas > 1 && <nav aria-label="Paginação" className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
            <button type="button" disabled={dados.pagina === 1} onClick={() => setPagina(dados.pagina - 1)} className="min-h-11 rounded-lg border border-teal-800 px-3 disabled:opacity-45">Anterior</button>
            <span>Página {dados.pagina} de {dados.totalPaginas}</span>
            <button type="button" disabled={dados.pagina === dados.totalPaginas} onClick={() => setPagina(dados.pagina + 1)} className="min-h-11 rounded-lg border border-teal-800 px-3 disabled:opacity-45">Próxima</button>
          </nav>}
        </>
      )}
      {alvo && <Confirmacao registro={alvo} fechar={() => setAlvo(undefined)} excluir={excluir} pendente={excluindo} erro={erroExclusao} />}
    </section>
  );
}
