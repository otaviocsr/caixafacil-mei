import { AsyncLocalStorage } from "node:async_hooks";
import NextAuth, { AuthError, type User } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { createPrismaClient } from "./db";
import { criarLimitadorLogin, enderecoCliente, origemPermitida } from "@/modules/auth/security";
import { loginSchema } from "@/modules/auth/schemas";
import { autenticarUsuario } from "@/modules/auth/service";

const runtime = globalThis as typeof globalThis & {
  caixaFacilPrisma?: ReturnType<typeof createPrismaClient>;
  caixaFacilLoginLimit?: ReturnType<typeof criarLimitadorLogin>;
};
const registration = new AsyncLocalStorage<Pick<User, "id" | "name" | "email">>();

export function usuarios() {
  const target = process.env.NODE_ENV === "test" ? "testing"
    : process.env.NODE_ENV === "production" ? "production" : "development";
  runtime.caixaFacilPrisma ??= createPrismaClient(target);
  return runtime.caixaFacilPrisma.usuario;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET,
  trustHost: Boolean(process.env.AUTH_URL),
  useSecureCookies: process.env.AUTH_URL?.startsWith("https://") ?? process.env.NODE_ENV === "production",
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: { email: {}, senha: {} },
      async authorize(credentials, request) {
        if (!origemPermitida(request.headers)) return null;
        const createdUser = registration.getStore();
        if (createdUser?.email && credentials.email === createdUser.email) return createdUser;

        const input = loginSchema.safeParse(credentials);
        if (!input.success) return null;
        runtime.caixaFacilLoginLimit ??= criarLimitadorLogin();
        if (!runtime.caixaFacilLoginLimit(input.data.email, enderecoCliente(request.headers))) return null;
        return autenticarUsuario(usuarios(), input.data);
      },
    }),
  ],
  callbacks: {
    redirect({ url, baseUrl }) {
      const origin = new URL(process.env.AUTH_URL ?? baseUrl).origin;
      try {
        const destination = new URL(url, origin);
        if (destination.origin === origin && ["/dashboard", "/login"].includes(destination.pathname)) {
          return origin + destination.pathname;
        }
      } catch {
        // A URL recebida pode ser controlada pelo cliente.
      }
      return origin + "/login";
    },
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      return session;
    },
  },
  logger: {
    error(error) {
      if (!(error instanceof AuthError) || error.type !== "CredentialsSignin") {
        console.error("Falha de autenticação.");
      }
    },
  },
});

// A identidade vem do cadastro recém-persistido, no contexto desta requisição.
export function signInAfterRegistration(user: { id: string; nome: string; email: string }) {
  return registration.run({ id: user.id, name: user.nome, email: user.email }, () =>
    signIn("credentials", { email: user.email, redirect: false, redirectTo: "/dashboard" }),
  );
}

declare module "next-auth" {
  interface Session {
    user: { id?: string; name?: string | null; email?: string | null; image?: string | null };
  }
}
