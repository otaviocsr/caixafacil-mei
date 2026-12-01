import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { getAuthenticatedUserId } from "@/lib/session";

export default async function CadastroPage() {
  if (await getAuthenticatedUserId()) redirect("/dashboard");
  return (
    <>
      <h1 className="text-center text-2xl font-bold text-teal-950">Criar conta</h1>
      <AuthForm cadastro />
    </>
  );
}
