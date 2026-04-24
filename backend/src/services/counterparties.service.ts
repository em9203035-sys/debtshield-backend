import { db } from "../config/db.js";
import { NotFoundError } from "../lib/app-error.js";

export async function createCounterparty(input: {
  company_id: string;
  legal_name: string;
  email?: string | null;
  country?: string | null;
}) {
  const { data, error } = await db
    .from("counterparties")
    .insert({
      company_id: input.company_id,
      legal_name: input.legal_name,
      email: input.email ?? null,
      country: input.country ?? null,
      risk_band: "low"
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function listCounterparties(companyId: string) {
  const { data, error } = await db
    .from("counterparties")
    .select("*")
    .eq("company_id", companyId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

export async function getCounterpartyById(id: string) {
  const { data, error } = await db
    .from("counterparties")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) throw new NotFoundError("Counterparty not found");
  return data;
}

export async function updateCounterparty(
  id: string,
  input: {
    legal_name?: string;
    email?: string | null;
    country?: string | null;
  }
) {
  const { data, error } = await db
    .from("counterparties")
    .update({
      ...(typeof input.legal_name !== "undefined" ? { legal_name: input.legal_name } : {}),
      ...(typeof input.email !== "undefined" ? { email: input.email } : {}),
      ...(typeof input.country !== "undefined" ? { country: input.country } : {})
    })
    .eq("id", id)
    .select()
    .single();

  if (error || !data) throw new NotFoundError("Counterparty not found");
  return data;
}

export async function deleteCounterparty(id: string) {
  const { data, error } = await db
    .from("counterparties")
    .delete()
    .eq("id", id)
    .select()
    .single();

  if (error || !data) throw new NotFoundError("Counterparty not found");
  return data;
}
