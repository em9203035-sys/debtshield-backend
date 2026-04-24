import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  getMyAssignments,
  patchMyAssignment
} from "../controllers/partner-work.controller.js";

const router = Router();

router.get("/my-assignments", requireAuth, requireRole("partner"), getMyAssignments);
router.patch("/my-assignments", requireAuth, requireRole("partner"), patchMyAssignment);

export default router;
