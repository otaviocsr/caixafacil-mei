"use client";

import { useState, type FormEvent } from "react";
import useSWR from "swr";
import type { ResumoMei } from "@/modules/mei/regras";
import { buscar } from "../lancamentos/api";
import { controle } from "../lancamentos/formulario";
import { ResumoLimite } from "./resumo-mei";

export function PainelMei({ anoAtual }: { anoAtual: string }) {
  const [ano, setAno] = useState(anoAtual);
  const consulta = useSWR<ResumoMei>(`/api/mei/limite?ano=${ano}`, buscar, { shouldRetryOnError: false });

  function aplicar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const campo = new FormData(event.currentTarget).get("ano");
    if (typeof campo === "string" && /^(?!0000)\d{4}$/.test(campo)) setAno(campo);
  }

  return (
    <section className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold text-teal-950">Meu MEI</h1>
      <p className="mt-1 text-sm text-slate-700">Acompanhe o limite de faturamento</p>
      <form onSubmit={aplicar} className="my-5 flex flex-wrap items-end gap-2">
        <label className="w-36 text-sm font-semibold">Ano de referência
          <input name="ano" defaultValue={ano} inputMode="numeric" pattern="(?!0000)[0-9]{4}" maxLength={4} required className={controle} />
        </label>
        <button className="min-h-11 rounded-lg bg-teal-800 px-4 font-semibold text-white">Consultar</button>
      </form>
      {consulta.isLoading && <p role="status">Carregando faturamento…</p>}
      {consulta.error && <p role="alert" className="text-sm text-red-800">Não foi possível carregar o faturamento. <button type="button" className="underline" onClick={() => void consulta.mutate()}>Tentar novamente</button></p>}
      {consulta.data && !consulta.error && <ResumoLimite dados={consulta.data} />}
      <p className="mt-4 rounded-lg bg-slate-100 p-3 text-sm text-slate-700">
        Este acompanhamento é gerencial. O cálculo soma as receitas registradas no ano e não substitui apuração fiscal ou orientação contábil. O MVP não calcula o limite proporcional no ano de abertura do MEI.
      </p>
    </section>
  );
}
