import { z } from "zod";

export function parsePagination(query: Record<string, unknown>) {
  const schema = z.object({
    page: z.coerce.number().int().positive().default(1),
    page_size: z.coerce.number().int().positive().max(100).default(20)
  });

  return schema.parse(query);
}
