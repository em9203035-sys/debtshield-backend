import { Router } from "express";
import {
  getAssignments,
  postAssignment,
  patchAssignmentStatus
} from "../controllers/assignments.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, requireRole("admin"), getAssignments);
router.post("/", requireAuth, requireRole("admin"), postAssignment);
router.patch("/:id/status", requireAuth, requireRole("admin"), patchAssignmentStatus);

export default router;
