import { exportCounterpartiesCsv, exportInvoicesCsv } from "../services/export.service.js";
export async function getExportInvoices(req, res) {
    if (!req.auth?.companyId)
        return res.status(403).json({ error: "Forbidden" });
    const csv = await exportInvoicesCsv(req.auth.companyId);
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=invoices.csv");
    res.send(csv);
}
export async function getExportCounterparties(req, res) {
    if (!req.auth?.companyId)
        return res.status(403).json({ error: "Forbidden" });
    const csv = await exportCounterpartiesCsv(req.auth.companyId);
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=counterparties.csv");
    res.send(csv);
}
