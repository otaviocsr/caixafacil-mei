import { AuthError } from "next-auth";
import { signInAfterRegistration, usuarios } from "@/lib/auth";
import { cadastroSchema } from "./schemas";
import { cadastrarUsuario, EmailEmUso } from "./service";

export async function registrar(input: unknown) {
  const parsed = cadastroSchema.safeParse(input);
  if (!parsed.success) {
    return { status: 422, message: "Confira os campos do cadastro.", fields: parsed.error.flatten().fieldErrors } as const;
  }

  let user;
  try {
    user = await cadastrarUsuario(usuarios(), parsed.data);
  } catch (error) {
    if (error instanceof EmailEmUso) {
      return { status: 409, message: error.message, fields: { email: [error.message] } } as const;
    }
    return { status: 500, message: "Não foi possível criar a conta agora. Tente novamente." } as const;
  }

  let authenticated = false;
  try {
    const destination = await signInAfterRegistration(user);
    authenticated = new URL(destination, process.env.AUTH_URL).pathname === "/dashboard";
  } catch (error) {
    if (!(error instanceof AuthError)) throw error;
  }
  return { status: 201, user, authenticated } as const;
}
