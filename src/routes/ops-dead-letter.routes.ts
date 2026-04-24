import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { getDeadLetterSummary } from "../controllers/ops-dead-letter.controller.js";

const router = Router();

router.get("/", requireAuth, requireRole("admin"), getDeadLetterSummary);

export default router;
