import { Router } from "express";
import { createSignedUpload, finalizeUpload, getDocumentDownloadUrl, getDocuments } from "../controllers/document-upload.controller.js";
const router = Router();
router.post("/signed-url", createSignedUpload);
router.post("/finalize", finalizeUpload);
router.get("/", getDocuments);
router.get("/:id/download-url", getDocumentDownloadUrl);
export default router;
