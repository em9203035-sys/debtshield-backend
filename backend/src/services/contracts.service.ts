import { db } from "../config/db.js";
import { NotFoundError } from "../lib/app-error.js";

export async function createContract(input: {
  company_id: string;
  counterparty_id?: string | null;
  title: string;
  jurisdiction?: string | null;
  file_url?: string | null;
  protected_flag?: boolean;
}) {
  const { data, error } = await db
    .from("contracts")
    .insert({
      company_id: input.company_id,
      counterparty_id: input.counterparty_id ?? null,
      title: input.title,
      jurisdiction: input.jurisdiction ?? null,
      file_url: input.file_url ?? null,
      protected_flag: input.protected_flag ?? false,
      status: "draft"
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function listContracts(companyId: string) {
  const { data, error } = await db
    .from("contracts")
    .select("*")
    .eq("company_id", companyId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

export async function getContractById(id: string) {
  const { data, error } = await db
    .from("contracts")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) throw new NotFoundError("Contract not found");
  return data;
}

export async function updateContract(
  id: string,
  input: {
    title?: string;
    jurisdiction?: string | null;
    file_url?: string | null;
  }
) {
  const { data, error } = await db
    .from("contracts")
    .update({
      ...(typeof input.title !== "undefined" ? { title: input.title } : {}),
      ...(typeof input.jurisdiction !== "undefined" ? { jurisdiction: input.jurisdiction } : {}),
      ...(typeof input.file_url !== "undefined" ? { file_url: input.file_url } : {})
    })
    .eq("id", id)
    .select()
    .single();

  if (error || !data) throw new NotFoundError("Contract not found");
  return data;
}

export async function archiveContract(id: string) {
  const { data, error } = await db
    .from("contracts")
    .update({ status: "closed" })
    .eq("id", id)
    .select()
    .single();

  if (error || !data) throw new NotFoundError("Contract not found");
  return data;
}

export async function deleteContract(id: string) {
  const { data, error } = await db
    .from("contracts")
    .delete()
    .eq("id", id)
    .select()
    .single();

  if (error || !data) throw new NotFoundError("Contract not found");
  return data;
}
