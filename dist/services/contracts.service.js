import { db } from "../config/db.js";
import { NotFoundError } from "../lib/app-error.js";
export async function createContract(input) {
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
    if (error)
        throw new Error(error.message);
    return data;
}
export async function listContracts(companyId) {
    const { data, error } = await db
        .from("contracts")
        .select("*")
        .eq("company_id", companyId)
        .order("created_at", { ascending: false });
    if (error)
        throw new Error(error.message);
    return data;
}
export async function getContractById(id) {
    const { data, error } = await db
        .from("contracts")
        .select("*")
        .eq("id", id)
        .single();
    if (error || !data)
        throw new NotFoundError("Contract not found");
    return data;
}
export async function updateContract(id, input) {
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
    if (error || !data)
        throw new NotFoundError("Contract not found");
    return data;
}
export async function archiveContract(id) {
    const { data, error } = await db
        .from("contracts")
        .update({ status: "closed" })
        .eq("id", id)
        .select()
        .single();
    if (error || !data)
        throw new NotFoundError("Contract not found");
    return data;
}
export async function deleteContract(id) {
    const { data, error } = await db
        .from("contracts")
        .delete()
        .eq("id", id)
        .select()
        .single();
    if (error || !data)
        throw new NotFoundError("Contract not found");
    return data;
}
