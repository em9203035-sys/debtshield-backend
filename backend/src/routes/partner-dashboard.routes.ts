import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { getMyPartnerDashboard } from "../controllers/partner-dashboard.controller.js";

const router = Router();

router.get("/score-dashboard", requireAuth, requireRole("partner"), getMyPartnerDashboard);

export default router;
