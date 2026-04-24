import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  getCollectionsChart,
  getEscalationStageChart,
  getRiskBandChart
} from "../controllers/charts.controller.js";

const router = Router();

router.get("/collections-over-time", requireAuth, requireRole("client", "admin"), getCollectionsChart);
router.get("/risk-band-distribution", requireAuth, requireRole("client", "admin"), getRiskBandChart);
router.get("/escalation-stage-distribution", requireAuth, requireRole("client", "admin"), getEscalationStageChart);

export default router;
