import { Router } from "express";
import {
  getPartners,
  postPartnerApplication,
  postPartnerApproval,
  postPartnerRejection
} from "../controllers/partners.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

/**
 * @openapi
 * /api/partners:
 *   post:
 *     summary: Apply as a partner
 *     tags: [Partners]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PartnerApplicationRequest'
 *     responses:
 *       201:
 *         description: Partner application created
 */
router.post("/", postPartnerApplication);

/**
 * @openapi
 * /api/partners:
 *   get:
 *     summary: List partners
 *     tags: [Partners]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, approved, rejected]
 *     responses:
 *       200:
 *         description: Partner list
 */
router.get("/", requireAuth, requireRole("admin"), getPartners);

/**
 * @openapi
 * /api/partners/approve:
 *   post:
 *     summary: Approve partner
 *     tags: [Partners]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Partner approved
 */
router.post("/approve", requireAuth, requireRole("admin"), postPartnerApproval);

/**
 * @openapi
 * /api/partners/reject:
 *   post:
 *     summary: Reject partner
 *     tags: [Partners]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Partner rejected
 */
router.post("/reject", requireAuth, requireRole("admin"), postPartnerRejection);

export default router;
