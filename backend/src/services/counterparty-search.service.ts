import { db } from "../config/db.js";

function normalizeName(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

export async function searchCounterparties(input: {
  company_id: string;
  q?: string;
  country?: string;
  risk_band?: string;
  page?: number;
  page_size?: number;
}) {
  const page = input.page ?? 1;
  const pageSize = input.page_size ?? 20;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = db
    .from("counterparties")
    .select("*", { count: "exact" })
    .eq("company_id", input.company_id)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (input.country) {
    query = query.eq("country", input.country);
  }

  if (input.risk_band) {
    query = query.eq("risk_band", input.risk_band);
  }

  if (input.q) {
    query = query.ilike("legal_name", `%${input.q}%`);
  }

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);

  return {
    items: data ?? [],
    total: count ?? 0,
    page,
    page_size: pageSize
  };
}

export async function findPotentialDuplicates(input: {
  company_id: string;
  legal_name: string;
  email?: string | null;
}) {
  const { data, error } = await db
    .from("counterparties")
    .select("*")
    .eq("company_id", input.company_id);

  if (error) throw new Error(error.message);

  const targetName = normalizeName(input.legal_name);

  const matches = (data ?? []).filter((row) => {
    const nameMatch = normalizeName(row.legal_name) === targetName;
    const emailMatch =
      input.email &&
      row.email &&
      row.email.toLowerCase() === input.email.toLowerCase();

    return nameMatch || Boolean(emailMatch);
  });

  return matches;
}
