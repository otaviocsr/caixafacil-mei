import { PainelMei } from "@/components/mei/painel-mei";
import { diaAtual } from "@/lib/datas";

export default function MeuMeiPage() {
  return <PainelMei anoAtual={diaAtual().slice(0, 4)} />;
}
