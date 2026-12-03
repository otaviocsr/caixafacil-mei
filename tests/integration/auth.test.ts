import { randomUUID } from "node:crypto";
import { compare } from "bcryptjs";
import { describe, expect, it } from "vitest";
import type { Prisma } from "../../src/generated/prisma/client";
import { cadastroSchema } from "../../src/modules/auth/schemas";
import { autenticarUsuario, cadastrarUsuario, EmailEmUso } from "../../src/modules/auth/service";
import { setupTestingDatabase, transactionLimits } from "./testing-db";

const db = setupTestingDatabase();
const rollback = new Error("Encerrar a transação de teste.");
const senha = "senha-ficticia-de-teste";

async function withUsuario(test: (tx: Prisma.TransactionClient, email: string) => Promise<void>) {
  try {
    await db.$transaction(async (tx) => {
      await test(tx, `vitest-auth-${randomUUID()}@example.invalid`);
      throw rollback;
    }, transactionLimits);
  } catch (error) {
    if (error !== rollback) throw error;
  }
}

function cadastro(email: string) {
  return cadastroSchema.parse({ nome: "Pessoa Teste Vitest", email, senha, confirmarSenha: senha });
}

describe("Cadastro e credenciais no banco testing", () => {
  it("AUTH-I01 cria usuário válido, normaliza e-mail e persiste somente hash", async () => {
    await withUsuario(async (tx, email) => {
      const user = await cadastrarUsuario(tx.usuario, cadastro(` ${email.toUpperCase()} `));
      expect(user).toEqual({ id: expect.any(String), nome: "Pessoa Teste Vitest", email });
      const persisted = await tx.usuario.findUniqueOrThrow({ where: { id: user.id } });
      expect(persisted.senhaHash.startsWith("$2")).toBe(true);
      expect(persisted.senhaHash === senha).toBe(false);
      expect(await compare(senha, persisted.senhaHash)).toBe(true);
    });
  });

  it("AUTH-I02 traduz a restrição de e-mail duplicado para erro de cadastro", async () => {
    await withUsuario(async (tx, email) => {
      await cadastrarUsuario(tx.usuario, cadastro(email));
      await expect(cadastrarUsuario(tx.usuario, cadastro(email.toUpperCase()))).rejects.toBeInstanceOf(EmailEmUso);
    });
  });

  it("AUTH-I03 autentica credenciais válidas sem retornar o hash", async () => {
    await withUsuario(async (tx, email) => {
      const user = await cadastrarUsuario(tx.usuario, cadastro(email));
      await expect(autenticarUsuario(tx.usuario, { email: email.toUpperCase(), senha }))
        .resolves.toEqual({ id: user.id, name: user.nome, email });
    });
  });

  it("AUTH-I04 rejeita senha incorreta", async () => {
    await withUsuario(async (tx, email) => {
      await cadastrarUsuario(tx.usuario, cadastro(email));
      await expect(autenticarUsuario(tx.usuario, { email, senha: "outra-senha-ficticia" })).resolves.toBeNull();
    });
  });

  it("AUTH-I05 rejeita usuário inexistente com o mesmo resultado da senha incorreta", async () => {
    await withUsuario(async (tx, email) => {
      await expect(autenticarUsuario(tx.usuario, { email, senha })).resolves.toBeNull();
    });
  });
});
