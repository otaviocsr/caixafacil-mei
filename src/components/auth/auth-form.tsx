"use client";

import Link from "next/link";
import { useActionState } from "react";
import { criarConta, entrar } from "@/app/(auth)/actions";

const labels = {
  nome: "Nome",
  email: "E-mail",
  senha: "Senha",
  confirmarSenha: "Confirmar senha",
} as const;

export function AuthForm({ cadastro, initialError, accountCreated }: {
  cadastro: boolean;
  initialError?: string;
  accountCreated?: boolean;
}) {
  const [state, action, pending] = useActionState(cadastro ? criarConta : entrar, {});
  const fields = cadastro ? (["nome", "email", "senha", "confirmarSenha"] as const) : (["email", "senha"] as const);
  const error = state.message ?? initialError;

  return (
    <form action={action} aria-busy={pending} className="mt-7 space-y-4">
      {accountCreated && !error && (
        <p role="status" className="rounded-lg bg-teal-50 p-3 text-sm text-teal-950">
          Conta criada. Entre com seu e-mail e senha.
        </p>
      )}
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {fields.map((field) => {
        const password = field === "senha" || field === "confirmarSenha";
        const fieldError = state.fields?.[field]?.[0];
        const help = cadastro && field === "senha";
        return (
          <div key={field}>
            <label htmlFor={field} className="block text-sm font-semibold text-slate-800">{labels[field]}</label>
            <input
              id={field}
              name={field}
              type={password ? "password" : field === "email" ? "email" : "text"}
              autoComplete={password ? (cadastro ? "new-password" : "current-password") : field === "email" ? "email" : "name"}
              autoCapitalize={field === "email" ? "none" : undefined}
              required
              maxLength={field === "nome" ? 80 : field === "email" ? 254 : undefined}
              aria-invalid={fieldError ? true : undefined}
              aria-describedby={[help && "senha-ajuda", fieldError && `${field}-erro`].filter(Boolean).join(" ") || undefined}
              className="mt-1 block min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-base text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            />
            {help && <p id="senha-ajuda" className="mt-1 text-xs text-slate-700">Mínimo de 8 caracteres.</p>}
            {fieldError && <p id={`${field}-erro`} className="mt-1 text-sm text-red-800">{fieldError}</p>}
          </div>
        );
      })}
      {cadastro && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
          Usamos seu nome, e-mail e os dados financeiros que você registrar para oferecer o controle do seu negócio.
          Sua senha é protegida por hash.
        </p>
      )}
      <button type="submit" disabled={pending} className="min-h-11 w-full rounded-lg bg-teal-800 px-4 font-semibold text-white hover:bg-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-65">
        {pending ? (cadastro ? "Criando conta…" : "Entrando…") : (cadastro ? "Criar conta" : "Entrar")}
      </button>
      <p className="text-center text-sm text-slate-700">
        {cadastro ? "Já tem conta? " : "Ainda não tem conta? "}
        <Link href={cadastro ? "/login" : "/cadastro"} className="inline-flex min-h-11 items-center font-semibold text-teal-800 underline underline-offset-2">
          {cadastro ? "Entrar" : "Criar conta"}
        </Link>
      </p>
    </form>
  );
}
