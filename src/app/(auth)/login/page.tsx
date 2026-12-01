import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { getAuthenticatedUserId } from "@/lib/session";
import { credenciaisInvalidas } from "@/modules/auth/schemas";

export default async function LoginPage({ searchParams }: {
  searchParams: Promise<{ error?: string; cadastro?: string }>;
}) {
  if (await getAuthenticatedUserId()) redirect("/dashboard");
  const { error, cadastro } = await searchParams;
  return (
    <>
      <div className="text-center">
        <span aria-hidden="true" className="mx-auto grid size-14 place-items-center rounded-2xl bg-teal-800 text-2xl font-bold text-white">C</span>
        <h1 className="mt-4 text-2xl font-bold text-teal-950">CaixaFácil MEI</h1>
        <p className="mt-1 text-sm text-slate-700">Controle financeiro simples para o seu negócio</p>
      </div>
      <AuthForm cadastro={false} initialError={error ? credenciaisInvalidas : undefined} accountCreated={cadastro === "concluido"} />
    </>
  );
}
