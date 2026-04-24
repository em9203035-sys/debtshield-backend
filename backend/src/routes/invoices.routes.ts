import { Router } from "express";
import {
  getInvoices,
  patchInvoice,
  postInvoice,
  removeInvoice
} from "../controllers/invoices.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { withIdempotency } from "../middleware/idempotency.js";

const router = Router();

/**
 * @openapi
 * /api/invoices:
 *   get:
 *     summary: List invoices
 *     tags: [Invoices]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Paginated invoice list
 */
router.get("/", requireAuth, requireRole("client", "admin"), getInvoices);

/**
 * @openapi
 * /api/invoices:
 *   post:
 *     summary: Create invoice
 *     tags: [Invoices]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Invoice created
 */
router.post("/", requireAuth, requireRole("client", "admin"), withIdempotency, postInvoice);

/**
 * @openapi
 * /api/invoices/{id}:
 *   patch:
 *     summary: Update invoice
 *     tags: [Invoices]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Invoice updated
 */
router.patch("/:id", requireAuth, requireRole("client", "admin"), patchInvoice);

/**
 * @openapi
 * /api/invoices/{id}:
 *   delete:
 *     summary: Delete invoice
 *     tags: [Invoices]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Invoice deleted
 */
router.delete("/:id", requireAuth, requireRole("client", "admin"), removeInvoice);

export default router;
