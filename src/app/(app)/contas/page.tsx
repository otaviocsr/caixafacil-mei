import { Contas } from "@/components/contas/contas";
import { diaAtual } from "@/lib/datas";

export default function ContasPage() {
  return <Contas hoje={diaAtual()} />;
}
