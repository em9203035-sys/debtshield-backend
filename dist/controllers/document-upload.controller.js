import { finalizeUploadSchema, listDocumentsSchema, signedUploadRequestSchema } from "../validation/document-upload.validation.js";
import { createSignedDownloadUrl, createSignedUploadTarget, finalizeUploadedDocument, listUploadedDocuments } from "../services/document-upload.service.js";
export async function createSignedUpload(req, res) {
    const parsed = signedUploadRequestSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({
            success: false,
            error: "Invalid signed upload request",
            details: parsed.error.flatten()
        });
    }
    const result = await createSignedUploadTarget(parsed.data);
    return res.status(200).json({
        success: true,
        data: result
    });
}
export async function finalizeUpload(req, res) {
    const parsed = finalizeUploadSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({
            success: false,
            error: "Invalid finalize upload payload",
            details: parsed.error.flatten()
        });
    }
    const created = await finalizeUploadedDocument(parsed.data);
    return res.status(201).json({
        success: true,
        data: created
    });
}
export async function getDocuments(req, res) {
    const parsed = listDocumentsSchema.safeParse({
        owner_type: req.query.owner_type,
        owner_id: req.query.owner_id
    });
    if (!parsed.success) {
        return res.status(400).json({
            success: false,
            error: "Invalid document list query",
            details: parsed.error.flatten()
        });
    }
    const docs = await listUploadedDocuments(parsed.data.owner_type, parsed.data.owner_id);
    return res.status(200).json({
        success: true,
        data: docs
    });
}
export async function getDocumentDownloadUrl(req, res) {
    const id = req.params.id;
    if (!id) {
        return res.status(400).json({
            success: false,
            error: "Missing document id"
        });
    }
    const docs = await listUploadedDocuments("recovery_intake", req.query.owner_id).catch(() => []);
    let found = docs.find((d) => d.id === id);
    if (!found) {
        const partnerDocs = await listUploadedDocuments("partner_application", req.query.owner_id).catch(() => []);
        found = partnerDocs.find((d) => d.id === id);
    }
    if (!found) {
        return res.status(404).json({
            success: false,
            error: "Document not found"
        });
    }
    const url = await createSignedDownloadUrl(found.storage_bucket, found.storage_path);
    return res.status(200).json({
        success: true,
        data: { url }
    });
}
