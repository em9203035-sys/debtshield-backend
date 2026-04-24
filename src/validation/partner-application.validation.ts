import { z } from "zod";

export const partnerApplicationSchema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional().nullable(),
  country: z.string().optional().nullable(),
  jurisdictions: z.string().optional().nullable(),
  education: z.string().optional().nullable(),
  years_experience: z.union([z.string(), z.number()]).optional().transform((value) => {
    if (value === undefined || value === null || value === "") return null;
    return Number(value);
  }),
  specializations: z.string().optional().nullable(),
  licenses: z.string().optional().nullable(),
  documents_note: z.string().optional().nullable(),
  accepted_terms: z.boolean()
});

export type PartnerApplicationInput = z.infer<typeof partnerApplicationSchema>;
