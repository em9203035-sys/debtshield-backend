import { db } from "../config/db.js";
import { createAuditLog } from "./audit.service.js";
export async function createTemplate(input) {
    const { data, error } = await db
        .from("contract_templates")
        .insert({
        company_id: input.company_id ?? null,
        name: input.name,
        jurisdiction: input.jurisdiction ?? null,
        template_body: input.template_body,
        is_system: input.is_system ?? false
    })
        .select()
        .single();
    if (error)
        throw new Error(error.message);
    await createAuditLog({
        actor_user_id: input.actor_user_id ?? null,
        actor_role: input.actor_role ?? null,
        entity_type: "contract_template",
        entity_id: data.id,
        action: "template_created",
        metadata: { name: input.name, jurisdiction: input.jurisdiction ?? null }
    });
    return data;
}
export async function listTemplates(input) {
    const page = input.page ?? 1;
    const pageSize = input.page_size ?? 20;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    let query = db
        .from("contract_templates")
        .select("*", { count: "exact" })
        .or(input.company_id
        ? `company_id.eq.${input.company_id},is_system.eq.true`
        : `is_system.eq.true`)
        .order("created_at", { ascending: false })
        .range(from, to);
    if (input.jurisdiction) {
        query = query.eq("jurisdiction", input.jurisdiction);
    }
    const { data, error, count } = await query;
    if (error)
        throw new Error(error.message);
    return {
        items: data ?? [],
        total: count ?? 0,
        page,
        page_size: pageSize
    };
}
export function renderTemplate(templateBody, variables) {
    return templateBody.replace(/\{\{(\w+)\}\}/g, (_, key) => {
        return variables[key] ?? `{{${key}}}`;
    });
}
