import { requireAuthenticatedUser } from "@/lib/session";
import Link from "next/link";

export default async function DashboardPage() {
  const user = await requireAuthenticatedUser();
  return (
    <>
      <section>
        <h1 className="text-2xl font-bold text-teal-950">Olá, {user.name ?? "MEI"}!</h1>
        <p className="mt-3 text-slate-700">Boas-vindas ao CaixaFácil MEI.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/lancamentos?novo=RECEITA" className="rounded-lg bg-teal-800 px-4 py-3 font-semibold text-white">Nova receita</Link>
          <Link href="/lancamentos?novo=DESPESA" className="rounded-lg bg-red-800 px-4 py-3 font-semibold text-white">Nova despesa</Link>
        </div>
      </section>
    </>
  );
}
