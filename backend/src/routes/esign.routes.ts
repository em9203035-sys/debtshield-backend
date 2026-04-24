import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  getSigningRequest,
  postSignContract,
  postSignatureRequest
} from "../controllers/esign.controller.js";

const router = Router();

router.post("/requests", requireAuth, requireRole("client", "admin"), postSignatureRequest);
router.get("/sign/:token", getSigningRequest);
router.post("/sign/:token", postSignContract);

export default router;
