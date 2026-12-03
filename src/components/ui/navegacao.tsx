"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { sair } from "@/app/(app)/actions";

const destinos = [
  ["/dashboard", "Início"], ["/lancamentos", "Lançamentos"], ["/contas", "Contas"], ["/meu-mei", "Meu MEI"],
] as const;

export function Navegacao() {
  const caminho = usePathname();
  const item = "flex min-h-11 items-center justify-center rounded-lg px-1 text-center text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 md:justify-start md:px-4 md:text-sm";
  return (
    <nav aria-label="Navegação principal" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 gap-0.5 border-t border-teal-100 bg-white px-1 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] text-teal-950 md:static md:flex md:flex-1 md:flex-col md:gap-2 md:border-0 md:bg-transparent md:p-3 md:text-white">
      {destinos.map(([href, nome]) => {
        const ativo = caminho === href || caminho.startsWith(`${href}/`);
        return <Link key={href} href={href} aria-current={ativo ? "page" : undefined} className={`${item} ${ativo ? "bg-teal-100 md:bg-teal-700 font-semibold" : "hover:bg-teal-50 md:hover:bg-teal-900"}`}>{nome}</Link>;
      })}
      <form action={sair} className="md:mt-auto">
        <button className={`${item} w-full hover:bg-teal-50 md:hover:bg-teal-900`}>Sair</button>
      </form>
    </nav>
  );
}
