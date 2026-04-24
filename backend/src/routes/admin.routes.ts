import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { postAssignEscalation, postAutoAssignEscalation } from "../controllers/assignments.controller.js";
import { postPartnerApproval, postPartnerRejection } from "../controllers/partners.controller.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.post("/assignments", postAssignEscalation);
router.post("/assignments/auto", postAutoAssignEscalation);
router.post("/partners/approve", postPartnerApproval);
router.post("/partners/reject", postPartnerRejection);

export default router;
