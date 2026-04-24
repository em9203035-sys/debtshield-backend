import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  getExportCounterparties,
  getExportInvoices
} from "../controllers/export.controller.js";

const router = Router();

router.get("/invoices.csv", requireAuth, requireRole("client", "admin"), getExportInvoices);
router.get("/counterparties.csv", requireAuth, requireRole("client", "admin"), getExportCounterparties);

export default router;
