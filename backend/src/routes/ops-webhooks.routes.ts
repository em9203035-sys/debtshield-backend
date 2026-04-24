import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  getWebhookEvents,
  postDeadLetterWebhook,
  postRetryWebhook
} from "../controllers/ops-webhooks.controller.js";

const router = Router();

/**
 * @openapi
 * /api/admin/webhooks:
 *   get:
 *     summary: List webhook events
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Webhook events list
 */
router.get("/", requireAuth, requireRole("admin"), getWebhookEvents);

/**
 * @openapi
 * /api/admin/webhooks/retry:
 *   post:
 *     summary: Retry webhook event
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Webhook queued for retry
 */
router.post("/retry", requireAuth, requireRole("admin"), postRetryWebhook);

/**
 * @openapi
 * /api/admin/webhooks/dead-letter:
 *   post:
 *     summary: Dead-letter webhook event
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Webhook dead-lettered
 */
router.post("/dead-letter", requireAuth, requireRole("admin"), postDeadLetterWebhook);

export default router;
