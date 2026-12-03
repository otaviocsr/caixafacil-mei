import { requireAuthenticatedUser } from "@/lib/session";
import { Painel } from "@/components/dashboard/painel";
import { diaAtual } from "@/lib/datas";

export default async function DashboardPage() {
  const user = await requireAuthenticatedUser();
  return <Painel nome={user.name ?? "MEI"} mesAtual={diaAtual().slice(0, 7)} />;
}
