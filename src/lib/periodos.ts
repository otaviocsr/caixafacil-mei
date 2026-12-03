import { z } from "zod";

export const mesSchema = z.string().regex(/^(?!0000)\d{4}-(0[1-9]|1[0-2])$/, "Informe um mês válido.");
export const anoSchema = z.string().regex(/^(?!0000)\d{4}$/, "Informe um ano válido.");
