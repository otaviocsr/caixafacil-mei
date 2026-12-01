import { Lancamentos } from "@/components/lancamentos/lancamentos";
import { diaAtual } from "@/lib/datas";
import { tipoSchema } from "@/modules/lancamentos/schemas";

export default async function LancamentosPage({ searchParams }: {
  searchParams: Promise<{ novo?: string }>;
}) {
  const { novo } = await searchParams;
  return <Lancamentos key={novo ?? ""} hoje={diaAtual()} novo={tipoSchema.safeParse(novo).data} />;
}
