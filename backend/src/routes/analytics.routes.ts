import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  getDashboardInvoiceBreakdown,
  getDashboardSummary
} from "../controllers/analytics.controller.js";

const router = Router();

router.get("/summary", requireAuth, requireRole("client", "admin"), getDashboardSummary);
router.get("/invoice-breakdown", requireAuth, requireRole("client", "admin"), getDashboardInvoiceBreakdown);

export default router;
