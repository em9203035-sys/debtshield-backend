import { db } from "../config/db.js";
function toCsv(rows) {
    if (rows.length === 0)
        return "";
    const headers = Object.keys(rows[0]);
    const lines = [
        headers.join(","),
        ...rows.map((row) => headers
            .map((header) => JSON.stringify(row[header] ?? ""))
            .join(","))
    ];
    return lines.join("\n");
}
export async function exportInvoicesCsv(companyId) {
    const { data, error } = await db
        .from("invoices")
        .select("*")
        .eq("company_id", companyId)
        .order("created_at", { ascending: false });
    if (error)
        throw new Error(error.message);
    return toCsv((data ?? []));
}
export async function exportCounterpartiesCsv(companyId) {
    const { data, error } = await db
        .from("counterparties")
        .select("*")
        .eq("company_id", companyId)
        .order("created_at", { ascending: false });
    if (error)
        throw new Error(error.message);
    return toCsv((data ?? []));
}
