import { parsePagination } from "../lib/pagination.js";
import { listAuditLogs } from "../services/audit.service.js";
export async function getAuditLogs(req, res) {
    const { page, page_size } = parsePagination(req.query);
    const entity_type = typeof req.query.entity_type === "string" ? req.query.entity_type : undefined;
    const entity_id = typeof req.query.entity_id === "string" ? req.query.entity_id : undefined;
    const result = await listAuditLogs({
        entity_type,
        entity_id,
        page,
        page_size
    });
    res.json(result);
}
