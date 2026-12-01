import type { ReactNode } from "react";
import { Navegacao } from "@/components/ui/navegacao";
import { DadosAutenticados } from "@/components/ui/dados-autenticados";
import { requireAuthenticatedUser } from "@/lib/session";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const { id } = await requireAuthenticatedUser();
  return (
    <div className="min-h-svh md:grid md:grid-cols-[13rem_minmax(0,1fr)]">
      <aside className="bg-teal-800 text-white md:sticky md:top-0 md:flex md:h-svh md:flex-col">
        <p className="px-5 py-4 font-semibold">CaixaFácil MEI</p>
        <Navegacao />
      </aside>
      <main className="mx-auto w-full max-w-5xl px-4 pt-6 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:px-6 md:py-9">
        <DadosAutenticados key={id}>{children}</DadosAutenticados>
      </main>
    </div>
  );
}
