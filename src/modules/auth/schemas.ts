import { z } from "zod";

const email = z.string().trim().toLowerCase().max(254, "Informe um e-mail válido.")
  .pipe(z.email("Informe um e-mail válido."));

export const loginSchema = z.object({
  email,
  senha: z.string().min(1, "Informe sua senha.")
    .refine((value) => new TextEncoder().encode(value).length <= 72, "Senha inválida."),
});

export const cadastroSchema = loginSchema.extend({
  nome: z.string().trim().min(2, "Informe um nome com pelo menos 2 caracteres.")
    .max(80, "Informe um nome de até 80 caracteres."),
  senha: z.string().refine((value) => Array.from(value).length >= 8, "Use pelo menos 8 caracteres.")
    .refine((value) => new TextEncoder().encode(value).length <= 72, "Use uma senha de até 72 bytes."),
  confirmarSenha: z.string(),
}).refine((data) => data.senha === data.confirmarSenha, {
  path: ["confirmarSenha"],
  message: "As senhas devem ser iguais.",
});

export type Cadastro = z.infer<typeof cadastroSchema>;

export const credenciaisInvalidas = "E-mail ou senha incorretos. Se fez várias tentativas, aguarde alguns minutos.";
