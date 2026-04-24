import { Router } from "express";
import {
  getEscalations,
  postEscalation
} from "../controllers/escalations.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, requireRole("client", "admin"), getEscalations);
router.post("/", requireAuth, requireRole("client", "admin"), postEscalation);

export default router;
