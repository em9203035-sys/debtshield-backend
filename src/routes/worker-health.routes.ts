import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { getWorkerHealth } from "../controllers/worker-health.controller.js";

const router = Router();

/**
 * @openapi
 * /api/admin/workers:
 *   get:
 *     summary: List worker health statuses
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Worker health list
 */
router.get("/", requireAuth, requireRole("admin"), getWorkerHealth);

export default router;
