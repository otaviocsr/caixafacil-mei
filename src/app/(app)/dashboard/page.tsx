import { requireAuthenticatedUser } from "@/lib/session";
import { sair } from "../actions";

export default async function DashboardPage() {
  const user = await requireAuthenticatedUser();
  return (
    <>
      <header className="bg-teal-800 px-5 py-4 font-semibold text-white">CaixaFácil MEI</header>
      <main className="mx-auto max-w-2xl px-5 py-10">
        <h1 className="text-2xl font-bold text-teal-950">Olá, {user.name ?? "MEI"}!</h1>
        <p className="mt-3 text-slate-700">Boas-vindas ao CaixaFácil MEI.</p>
        <form action={sair} className="mt-6">
          <button type="submit" className="min-h-11 rounded-lg border border-teal-800 px-5 font-semibold text-teal-900 hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800">Sair</button>
        </form>
      </main>
    </>
  );
}
