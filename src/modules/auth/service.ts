import { randomBytes } from "node:crypto";
import { compare, hash } from "bcryptjs";
import { Prisma } from "../../generated/prisma/client";
import { loginSchema, type Cadastro } from "./schemas";

type Usuarios = Pick<Prisma.TransactionClient["usuario"], "create" | "findUnique">;
const userFields = { id: true, nome: true, email: true } as const;
const bcryptCost = 12;
let dummyHash: Promise<string> | undefined;

export class EmailEmUso extends Error {}

export async function cadastrarUsuario(usuarios: Usuarios, { nome, email, senha }: Cadastro) {
  const senhaHash = await hash(senha, bcryptCost);
  try {
    return await usuarios.create({ data: { nome, email, senhaHash }, select: userFields });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new EmailEmUso("Já existe uma conta com este e-mail.");
    }
    throw error;
  }
}

export async function autenticarUsuario(usuarios: Usuarios, input: unknown) {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return null;

  dummyHash ??= hash(randomBytes(32).toString("hex"), bcryptCost);
  const { email, senha } = parsed.data;
  const [user, fallback] = await Promise.all([
    usuarios.findUnique({ where: { email }, select: { ...userFields, senhaHash: true } }),
    dummyHash,
  ]);
  if (!await compare(senha, user?.senhaHash ?? fallback) || !user) return null;
  return { id: user.id, name: user.nome, email: user.email };
}
