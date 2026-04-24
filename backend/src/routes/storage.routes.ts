import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  postSignedReadUrl,
  postSignedUploadUrl
} from "../controllers/storage.controller.js";

const router = Router();

router.post(
  "/signed-upload-url",
  requireAuth,
  requireRole("client", "admin"),
  postSignedUploadUrl
);

router.post(
  "/signed-read-url",
  requireAuth,
  requireRole("client", "admin", "partner", "admin"),
  postSignedReadUrl
);

export default router;
