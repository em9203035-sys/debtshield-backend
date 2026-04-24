import { z } from "zod";
import { createSignedReadUrl, createSignedUploadUrl } from "../services/storage.service.js";
export async function postSignedUploadUrl(req, res) {
    if (!req.auth?.companyId) {
        return res.status(403).json({ error: "Forbidden" });
    }
    const body = z.object({
        file_name: z.string().min(1)
    }).parse(req.body);
    const safeFileName = body.file_name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const filePath = `${req.auth.companyId}/${Date.now()}-${safeFileName}`;
    const signed = await createSignedUploadUrl({ filePath });
    res.json({
        file_path: filePath,
        ...signed
    });
}
export async function postSignedReadUrl(req, res) {
    const body = z.object({
        file_path: z.string().min(1),
        expires_in: z.number().int().positive().optional()
    }).parse(req.body);
    const signed = await createSignedReadUrl({
        filePath: body.file_path,
        expiresIn: body.expires_in
    });
    res.json(signed);
}
