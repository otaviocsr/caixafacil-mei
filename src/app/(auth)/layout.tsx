import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-svh bg-slate-50">
      <header className="bg-teal-800 px-4 py-3 text-center text-sm font-semibold text-white">CaixaFácil MEI</header>
      <main className="mx-auto w-full max-w-sm px-5 py-10 sm:py-14">{children}</main>
    </div>
  );
}
