import { z } from "zod";

export const uuidSchema = z.string().uuid();

export const moneySchema = z.number().finite().positive();

export const currencySchema = z.string().length(3).transform((v) => v.toUpperCase());

export function parseDateString(value: string) {
  const parsed = z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Invalid date");
  return parsed.parse(value);
}
