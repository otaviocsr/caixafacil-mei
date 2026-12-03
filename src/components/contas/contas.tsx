"use client";

import { useEffect, useRef, useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import { exibirDia } from "@/lib/datas";
import { formatarCentavos } from "@/lib/dinheiro";
import type { ContaDTO, ListaContas, TipoConta } from "@/modules/contas/schemas";
import type { CategoriaDTO } from "@/modules/lancamentos/schemas";
import { buscar } from "../lancamentos/api";
import { FormularioConta } from "./formulario";
import { chaveResumoFinanceiro } from "../ui/cache-financeiro";

const rota = "/api/contas";

function ConfirmarBaixa({ conta, pendente, erro, cancelar, confirmar }: {
  conta: ContaDTO; pendente: boolean; erro?: string; cancelar: () => void; confirmar: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  const pagar = conta.tipo === "A_PAGAR";
  return (
    <dialog ref={dialog} aria-labelledby="titulo-baixa" onCancel={(event) => { event.preventDefault(); if (!pendente) cancelar(); }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl bg-white p-5 text-teal-950 shadow-xl backdrop:bg-black/45">
      <h2 id="titulo-baixa" className="text-lg font-bold">{pagar ? "Confirmar pagamento?" : "Confirmar recebimento?"}</h2>
      <p className="mt-2 break-words text-sm text-slate-700">{conta.descricao} ({formatarCentavos(conta.valorCentavos)}) será registrada como {pagar ? "despesa" : "receita"} com a data de hoje.</p>
      {erro && <p role="alert" className="mt-2 text-sm text-red-800">{erro}</p>}
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={cancelar} disabled={pendente} className="min-h-11 rounded-lg border border-teal-800 px-4 text-sm font-semibold">Cancelar</button>
        <button type="button" onClick={confirmar} disabled={pendente} className="min-h-11 rounded-lg bg-teal-800 px-4 text-sm font-semibold text-white disabled:opacity-60">{pendente ? "Registrando…" : "Confirmar baixa"}</button>
      </div>
    </dialog>
  );
}

export function Contas({ hoje }: { hoje: string }) {
  const [tipo, setTipo] = useState<TipoConta>("A_PAGAR");
  const [nova, setNova] = useState(false);
  const [alvo, setAlvo] = useState<ContaDTO>();
  const [pendente, setPendente] = useState(false);
  const [erro, setErro] = useState<string>();
  const [aviso, setAviso] = useState<string>();
  const { mutate } = useSWRConfig();
  const lista = useSWR<ListaContas>(`${rota}?tipo=${tipo}`, buscar, { shouldRetryOnError: false });
  const categorias = useSWR<CategoriaDTO[]>("/api/categorias", buscar, { shouldRetryOnError: false });

  function atualizarContas() {
    void mutate((key) => typeof key === "string" && key.startsWith(`${rota}?`), undefined, { revalidate: true });
    void mutate(chaveResumoFinanceiro, undefined, { revalidate: true });
  }

  async function darBaixa() {
    if (!alvo || pendente) return;
    setPendente(true);
    setErro(undefined);
    try {
      const resultado = await buscar<{ criado: boolean }>(`${rota}/${encodeURIComponent(alvo.id)}/baixa`, { method: "POST" });
      setAlvo(undefined);
      setAviso(resultado.criado ? "Baixa registrada. O lançamento já está disponível." : "Esta conta já havia sido baixada.");
      atualizarContas();
      void mutate((key) => typeof key === "string" && key.startsWith("/api/lancamentos?"), undefined, { revalidate: true });
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Não foi possível dar baixa. Tente novamente.");
    } finally {
      setPendente(false);
    }
  }

  if (nova) return <FormularioConta inicial={tipo} hoje={hoje} categorias={categorias.data ?? []} carregando={categorias.isLoading}
    falhaCategorias={Boolean(categorias.error)} cancelar={() => setNova(false)} salvo={(selecionado) => {
      setTipo(selecionado); setNova(false); setAviso("Conta cadastrada."); atualizarContas();
    }} />;

  return (
    <section>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-teal-950">Contas</h1>
          <p className="mt-1 text-sm text-slate-700">Pagamentos e recebimentos com vencimento</p>
        </div>
        <button type="button" onClick={() => { setAviso(undefined); setNova(true); }} className="min-h-11 rounded-lg bg-teal-800 px-4 font-semibold text-white">+ Nova conta</button>
      </header>
      {aviso && <p role="status" className="mt-4 rounded-lg bg-teal-100 p-3 text-sm text-teal-950">{aviso}</p>}
      <div role="group" aria-label="Tipo de conta" className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-teal-50 p-1">
        {([["A_PAGAR", "A pagar"], ["A_RECEBER", "A receber"]] as const).map(([valor, nome]) => (
          <button key={valor} type="button" aria-pressed={tipo === valor} onClick={() => { setTipo(valor); setAviso(undefined); }}
            className={`min-h-11 rounded-lg px-2 text-sm font-semibold ${tipo === valor ? "bg-white text-teal-950 shadow-sm" : "text-slate-700"}`}>{nome}</button>
        ))}
      </div>
      {categorias.error && <p role="alert" className="mt-3 text-sm text-red-800">Não foi possível carregar as categorias. <button type="button" onClick={() => void categorias.mutate()} className="underline">Tentar novamente</button></p>}
      {lista.isLoading && <p role="status" className="mt-6">Carregando contas…</p>}
      {lista.error && <p role="alert" className="mt-6 text-red-800">Não foi possível carregar as contas. <button type="button" onClick={() => void lista.mutate()} className="underline">Tentar novamente</button></p>}
      {lista.data && !lista.error && (
        <>
          <div className="mt-5 rounded-xl border border-teal-100 bg-white p-4">
            <h2 className="text-sm font-semibold">Total em aberto</h2>
            <p className={`mt-1 break-words text-xl font-bold ${tipo === "A_PAGAR" ? "text-red-800" : "text-emerald-800"}`}>{formatarCentavos(lista.data.totalEmAberto)}</p>
          </div>
          {lista.data.itens.length === 0 ? <p className="mt-5 rounded-xl border border-teal-100 bg-white p-4 text-slate-700">Nenhuma conta {tipo === "A_PAGAR" ? "a pagar" : "a receber"} cadastrada.</p> :
            <ul className="mt-5 divide-y divide-teal-100 rounded-xl border border-teal-100 bg-white">
              {lista.data.itens.map((conta) => (
                <li key={conta.id} className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto]">
                  <div className="min-w-0">
                    <p className="break-words font-semibold">{conta.descricao}</p>
                    <p className="text-sm text-slate-700">Vencimento: {exibirDia(conta.vencimento)} · {conta.categoria.nome}</p>
                    <p className="mt-1 text-sm text-slate-700">{conta.status === "ABERTA" ? "Aberta" : `Baixada em ${exibirDia(conta.baixadaEm!)}`}</p>
                  </div>
                  <div className="min-w-0 sm:text-right">
                    <p className="break-words font-semibold">{formatarCentavos(conta.valorCentavos)}</p>
                    {conta.status === "ABERTA" && <button type="button" onClick={() => { setErro(undefined); setAlvo(conta); }}
                      className="min-h-11 rounded-lg px-2 text-sm font-semibold text-teal-800 hover:bg-teal-50">Dar baixa</button>}
                  </div>
                </li>
              ))}
            </ul>}
        </>
      )}
      {alvo && <ConfirmarBaixa conta={alvo} erro={erro} pendente={pendente} cancelar={() => setAlvo(undefined)} confirmar={darBaixa} />}
    </section>
  );
}
