import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  postAssignEscalation,
  postAutoAssignEscalation
} from "../controllers/assignments.controller.js";

const router = Router();

router.post("/", requireAuth, requireRole("admin"), postAssignEscalation);
router.post("/auto", requireAuth, requireRole("admin"), postAutoAssignEscalation);

export default router;
