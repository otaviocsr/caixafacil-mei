import { z } from "zod";
import { dataValida } from "../../lib/datas";
import { maxCentavos } from "../../lib/dinheiro";
import type { Tipo } from "../lancamentos/schemas";

export const tipoContaSchema = z.enum(["A_PAGAR", "A_RECEBER"], { error: "Selecione a pagar ou a receber." });
export const statusContaSchema = z.enum(["ABERTA", "BAIXADA"], { error: "Selecione um status válido." });

export const entradaContaSchema = z.object({
  tipo: tipoContaSchema,
  descricao: z.string({ error: "Informe uma descrição." }).trim().min(1, "Informe uma descrição.").max(120, "Use até 120 caracteres."),
  valorCentavos: z.number({ error: "Informe um valor válido." }).int("Informe centavos inteiros.")
    .positive("Informe um valor maior que zero.").max(maxCentavos, "Valor acima do limite permitido."),
  vencimento: z.iso.date({ error: "Informe um vencimento válido." }).refine(dataValida, "Informe um vencimento válido."),
  categoriaId: z.string({ error: "Selecione uma categoria." }).trim().min(1, "Selecione uma categoria.").max(128, "Categoria inválida."),
});

export const filtroContaSchema = z.object({ tipo: tipoContaSchema.optional(), status: statusContaSchema.optional() });

export type TipoConta = z.infer<typeof tipoContaSchema>;
export type StatusConta = z.infer<typeof statusContaSchema>;
export type EntradaConta = z.infer<typeof entradaContaSchema>;
export type FiltroConta = z.infer<typeof filtroContaSchema>;

export function tipoLancamentoDaConta(tipo: TipoConta): Tipo {
  return tipo === "A_PAGAR" ? "DESPESA" : "RECEITA";
}

export type ContaDTO = {
  id: string; tipo: TipoConta; status: StatusConta; descricao: string; valorCentavos: number;
  vencimento: string; baixadaEm: string | null; categoriaId: string; categoria: { nome: string };
};
export type ListaContas = { itens: ContaDTO[]; totalEmAberto: number };
