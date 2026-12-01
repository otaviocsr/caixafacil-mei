"use client";

import Link from "next/link";
import { useState } from "react";
import useSWR from "swr";
import { exibirDia } from "@/lib/datas";
import { formatarCentavos } from "@/lib/dinheiro";
import type { ResumoDashboard } from "@/modules/dashboard/service";
import { buscar } from "../lancamentos/api";
import { controle } from "../lancamentos/formulario";
import { ResumoLimite } from "../mei/resumo-mei";

export function Painel({ nome, mesAtual }: { nome: string; mesAtual: string }) {
  const [mes, setMes] = useState(mesAtual);
  const consulta = useSWR<ResumoDashboard>(`/api/dashboard?mes=${mes}`, buscar, { shouldRetryOnError: false });
  const dados = consulta.data;
  const card = "min-w-0 rounded-xl border border-teal-100 bg-white p-4";
  return (
    <section>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="break-words text-2xl font-bold text-teal-950">Olá, {nome}!</h1>
          <p className="mt-1 text-sm text-slate-700">Veja como está o seu negócio neste mês</p>
        </div>
        <label className="min-w-0 text-sm font-semibold">Mês do resumo
          <input type="month" value={mes} className={controle} onChange={(event) => {
            if (/^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(event.target.value)) setMes(event.target.value);
          }} />
        </label>
      </header>
      <div className="mt-5 flex flex-wrap gap-2">
        <Link href="/lancamentos?novo=RECEITA" className="rounded-lg bg-teal-800 px-4 py-3 text-sm font-semibold text-white">+ Receita</Link>
        <Link href="/lancamentos?novo=DESPESA" className="rounded-lg bg-red-800 px-4 py-3 text-sm font-semibold text-white">+ Despesa</Link>
      </div>
      {consulta.isLoading && <p role="status" className="mt-5">Carregando resumo financeiro…</p>}
      {consulta.error && <p role="alert" className="mt-5 text-sm text-red-800">Não foi possível carregar o resumo. <button type="button" className="underline" onClick={() => void consulta.mutate()}>Tentar novamente</button></p>}
      {dados && !consulta.error && (
        <>
          <dl className="mt-5 grid grid-cols-2 gap-2 lg:grid-cols-3 lg:gap-3">
            <div className={`${card} col-span-2 lg:col-span-1`}><dt className="text-sm font-semibold">Saldo do mês</dt>
              <dd className={`mt-1 break-words text-xl font-bold ${dados.saldoCentavos < 0 ? "text-red-800" : "text-teal-900"}`}>{formatarCentavos(dados.saldoCentavos)}</dd>
              {dados.saldoCentavos < 0 && <dd className="text-sm font-semibold text-red-800">Saldo negativo</dd>}
            </div>
            <div className={card}><dt className="text-sm font-semibold">Receitas</dt><dd className="mt-1 break-words font-bold text-emerald-800">+ {formatarCentavos(dados.receitasCentavos)}</dd></div>
            <div className={card}><dt className="text-sm font-semibold">Despesas</dt><dd className="mt-1 break-words font-bold text-red-800">− {formatarCentavos(dados.despesasCentavos)}</dd></div>
          </dl>
          {dados.movimentacoes === 0 && <p className="mt-3 rounded-lg bg-teal-50 p-3 text-sm text-teal-950">Nenhum lançamento neste mês. Use os atalhos para registrar uma receita ou despesa.</p>}
          <div className="mt-6 grid min-w-0 gap-4 lg:grid-cols-2">
            <section>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold">Próximas contas</h2><Link href="/contas" className="text-sm font-semibold text-teal-800 underline">Ver contas</Link></div>
              {dados.proximasContas.length === 0 ? <p className={`${card} text-sm text-slate-700`}>Nenhuma conta em aberto.</p> :
                <ul className="divide-y divide-teal-100 rounded-xl border border-teal-100 bg-white">
                  {dados.proximasContas.map((conta) => <li key={conta.id} className="p-3">
                    <p className="break-words font-semibold">{conta.descricao}</p>
                    <p className="break-words text-sm text-slate-700">{conta.tipo === "A_PAGAR" ? "A pagar" : "A receber"} · {exibirDia(conta.vencimento)} · {formatarCentavos(conta.valorCentavos)}</p>
                  </li>)}
                </ul>}
            </section>
            <section>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold">Limite anual do MEI</h2><Link href="/meu-mei" className="text-sm font-semibold text-teal-800 underline">Ver Meu MEI</Link></div>
              <ResumoLimite dados={dados.mei} compacto />
            </section>
          </div>
        </>
      )}
    </section>
  );
}
