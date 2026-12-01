import { z } from "zod";
import { dataValida, diaAtual } from "../../lib/datas";
import { maxCentavos } from "../../lib/dinheiro";

export const tipoSchema = z.enum(["RECEITA", "DESPESA"], { error: "Selecione receita ou despesa." });
export const idSchema = z.string().trim().min(1).max(128);

export function entradaLancamento(hoje = diaAtual()) {
  return z.object({
    tipo: tipoSchema,
    valorCentavos: z.number({ error: "Informe um valor válido." }).int("Informe um valor em centavos inteiros.")
      .positive("Informe um valor maior que zero.").max(maxCentavos, "Valor acima do limite permitido."),
    data: z.iso.date({ error: "Informe uma data válida." }).refine(dataValida, "Informe uma data válida.")
      .refine((data) => data <= hoje, "A data não pode ser futura. Use Contas para valores futuros."),
    categoriaId: z.string({ error: "Selecione uma categoria." }).trim().min(1, "Selecione uma categoria.").max(128, "Categoria inválida."),
    descricao: z.string().trim().max(120, "Use até 120 caracteres.").nullish().transform((value) => value || null),
  });
}

export const filtroSchema = z.object({
  mes: z.string().regex(/^(?!0000)\d{4}-(0[1-9]|1[0-2])$/, "Informe um mês válido.").optional(),
  tipo: tipoSchema.optional(),
  categoriaId: idSchema.optional(),
  pagina: z.string().regex(/^[1-9]\d{0,6}$/, "Informe uma página válida.").optional().transform((n) => Number(n ?? 1)),
});

export type Tipo = z.infer<typeof tipoSchema>;
export type EntradaLancamento = z.infer<ReturnType<typeof entradaLancamento>>;
export type FiltroLancamento = z.infer<typeof filtroSchema>;

export type CategoriaDTO = { id: string; nome: string; tipo: Tipo };
export type LancamentoDTO = {
  id: string; tipo: Tipo; valorCentavos: number; data: string; descricao: string | null;
  categoriaId: string; categoria: { nome: string }; contaId: string | null;
};
export type ListaLancamentos = {
  itens: LancamentoDTO[];
  totais: { receitas: number; despesas: number };
  pagina: number; totalPaginas: number;
};
