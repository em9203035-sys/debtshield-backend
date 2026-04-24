import { z } from "zod";

export const recoveryIntakeSchema = z.object({
  company_name: z.string().min(2),
  contact_name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional().nullable(),
  debtor_name: z.string().min(2),
  debtor_country: z.string().optional().nullable(),
  invoice_amount: z.union([z.string(), z.number()]).transform((value) => Number(value)),
  currency: z.string().min(3).max(10).default("USD"),
  invoice_number: z.string().optional().nullable(),
  contract_exists: z.union([z.boolean(), z.string()]).transform((value) => {
    if (typeof value === "boolean") return value;
    return value === "true" || value === "yes";
  }),
  accepted_success_fee: z.boolean(),
  documents_note: z.string().optional().nullable()
});

export type RecoveryIntakeInput = z.infer<typeof recoveryIntakeSchema>;
