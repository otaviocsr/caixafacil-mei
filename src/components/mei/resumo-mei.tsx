import { formatarCentavos } from "@/lib/dinheiro";
import type { ResumoMei } from "@/modules/mei/regras";

const percentualPt = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 6 });
const situacoes = {
  NORMAL: { titulo: "Situação normal", mensagem: "Continue registrando suas receitas e acompanhe o faturamento ao longo do ano.", cor: "bg-emerald-50 text-emerald-950", barra: "bg-emerald-700" },
  ATENCAO: { titulo: "Atenção", mensagem: "Você atingiu 80% do limite anual. Acompanhe as próximas receitas e planeje os próximos meses.", cor: "bg-amber-50 text-amber-950", barra: "bg-amber-700" },
  CRITICO: { titulo: "Situação crítica", mensagem: "Você atingiu ou ultrapassou o limite anual. Procure orientação de um contador ou consulte o Portal do Empreendedor.", cor: "bg-red-50 text-red-950", barra: "bg-red-700" },
} as const;

export function ResumoLimite({ dados, compacto = false }: { dados: ResumoMei; compacto?: boolean }) {
  const card = "rounded-xl border border-teal-100 bg-white p-4";

  if (dados.nivel === "SEM_CONFIGURACAO") {
    return (
      <div className={card}>
        <p className="text-sm font-semibold">Faturamento acumulado em {dados.ano}</p>
        <p className="mt-1 break-words text-xl font-bold text-teal-950">{formatarCentavos(dados.faturamentoCentavos)}</p>
        <p className="mt-3 text-sm text-slate-700">O limite de {dados.ano} ainda não está configurado.</p>
        {!compacto && dados.faturamentoCentavos === 0 && <p className="mt-3 text-sm text-slate-700">Nenhuma receita registrada neste ano.</p>}
      </div>
    );
  }

  const situacao = situacoes[dados.nivel];
  const barra = Math.min(100, dados.percentual);
  const percentual = `${percentualPt.format(dados.percentual)}%`;
  return (
    <div className={card}>
      <p className="text-sm font-semibold">Faturamento acumulado em {dados.ano}</p>
      <p className="mt-1 break-words text-xl font-bold text-teal-950">{formatarCentavos(dados.faturamentoCentavos)}</p>
      <div className="relative mt-4 h-3 rounded-full bg-slate-200" role="progressbar" aria-label="Uso do limite anual"
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={barra} aria-valuetext={`${percentual} do limite anual`}>
        <div className={`h-full rounded-full ${situacao.barra}`} style={{ width: `${barra}%` }} />
        <span aria-hidden="true" className="absolute -inset-y-1 left-[80%] w-0.5 rounded bg-slate-700" />
      </div>
      <div className="mt-2 flex flex-wrap justify-between gap-1 text-sm text-slate-700">
        <span>{percentual} do limite</span><span>Marco de atenção: 80%</span>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="min-w-0"><dt>Limite anual</dt><dd className="break-words font-semibold">{formatarCentavos(dados.limiteCentavos)}</dd></div>
        <div className="min-w-0"><dt>Valor restante</dt><dd className="break-words font-semibold">{formatarCentavos(dados.restanteCentavos)}</dd></div>
      </dl>
      <div className={`mt-4 rounded-lg p-3 text-sm ${situacao.cor}`}>
        <p className="font-semibold">{situacao.titulo}</p>
        {!compacto && <p className="mt-1">{situacao.mensagem}</p>}
      </div>
      {!compacto && dados.faturamentoCentavos === 0 && <p className="mt-3 text-sm text-slate-700">Nenhuma receita registrada neste ano.</p>}
    </div>
  );
}
