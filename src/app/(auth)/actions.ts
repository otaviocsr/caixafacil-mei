"use server";

import { AuthError } from "next-auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { signIn } from "@/lib/auth";
import { registrar } from "@/modules/auth/register";
import { credenciaisInvalidas, loginSchema } from "@/modules/auth/schemas";
import { origemPermitida } from "@/modules/auth/security";

type FormState = {
  message?: string;
  fields?: Partial<Record<"nome" | "email" | "senha" | "confirmarSenha", readonly string[]>>;
};

export async function entrar(_previous: FormState, form: FormData): Promise<FormState> {
  if (!origemPermitida(await headers())) return { message: "Não foi possível enviar o formulário desta origem." };
  const result = loginSchema.safeParse(Object.fromEntries(form));
  if (!result.success) return { message: credenciaisInvalidas };
  try {
    await signIn("credentials", { ...result.data, redirectTo: "/dashboard" });
  } catch (error) {
    if (error instanceof AuthError) return { message: credenciaisInvalidas };
    throw error;
  }
  redirect("/dashboard");
}

export async function criarConta(_previous: FormState, form: FormData): Promise<FormState> {
  if (!origemPermitida(await headers())) return { message: "Não foi possível enviar o formulário desta origem." };
  const result = await registrar(Object.fromEntries(form));
  if (result.status !== 201) {
    return { message: result.message, fields: "fields" in result ? result.fields : undefined };
  }
  redirect(result.authenticated ? "/dashboard" : "/login?cadastro=concluido");
}
