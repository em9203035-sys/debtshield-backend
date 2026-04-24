import { z } from "zod";
import { createEscalation, listEscalations } from "../services/escalations.service.js";
export async function postEscalation(req, res) {
    const body = z.object({
        invoice_id: z.string().uuid()
    }).parse(req.body);
    const escalation = await createEscalation(body);
    res.status(201).json(escalation);
}
export async function getEscalations(req, res) {
    const companyId = z.string().uuid().parse(req.query.company_id);
    const escalations = await listEscalations(companyId);
    res.json(escalations);
}
