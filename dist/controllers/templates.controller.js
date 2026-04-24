import { z } from "zod";
import { parsePagination } from "../lib/pagination.js";
import { createTemplate, listTemplates, renderTemplate } from "../services/templates.service.js";
export async function postTemplate(req, res) {
    const body = z.object({
        name: z.string().min(1),
        jurisdiction: z.string().nullable().optional(),
        template_body: z.string().min(1)
    }).parse(req.body);
    const result = await createTemplate({
        company_id: req.auth?.companyId ?? null,
        name: body.name,
        jurisdiction: body.jurisdiction ?? null,
        template_body: body.template_body,
        actor_user_id: req.auth?.userId ?? null,
        actor_role: req.auth?.role ?? null
    });
    res.status(201).json(result);
}
export async function getTemplates(req, res) {
    const { page, page_size } = parsePagination(req.query);
    const jurisdiction = typeof req.query.jurisdiction === "string" ? req.query.jurisdiction : undefined;
    const result = await listTemplates({
        company_id: req.auth?.companyId ?? null,
        jurisdiction,
        page,
        page_size
    });
    res.json(result);
}
export async function postRenderTemplate(req, res) {
    const body = z.object({
        template_body: z.string().min(1),
        variables: z.record(z.string())
    }).parse(req.body);
    const rendered = renderTemplate(body.template_body, body.variables);
    res.json({ rendered });
}
