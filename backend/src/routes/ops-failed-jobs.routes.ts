import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  getFailedJobs,
  postDeadLetterJob,
  postRetryFailedJob
} from "../controllers/ops-failed-jobs.controller.js";

const router = Router();

/**
 * @openapi
 * /api/admin/failed-jobs:
 *   get:
 *     summary: List failed jobs
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Failed jobs list
 */
router.get("/", requireAuth, requireRole("admin"), getFailedJobs);

/**
 * @openapi
 * /api/admin/failed-jobs/retry:
 *   post:
 *     summary: Retry failed job
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Failed job queued for retry
 */
router.post("/retry", requireAuth, requireRole("admin"), postRetryFailedJob);

/**
 * @openapi
 * /api/admin/failed-jobs/dead-letter:
 *   post:
 *     summary: Mark failed job as dead-letter
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Failed job marked dead
 */
router.post("/dead-letter", requireAuth, requireRole("admin"), postDeadLetterJob);

export default router;
