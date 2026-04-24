import { Router } from "express";
import {
  getContracts,
  patchContract,
  postArchiveContract,
  postContract,
  removeContract
} from "../controllers/contracts.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { withIdempotency } from "../middleware/idempotency.js";

const router = Router();

/**
 * @openapi
 * /api/contracts:
 *   get:
 *     summary: List contracts
 *     tags: [Contracts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Contract list
 */
router.get("/", requireAuth, requireRole("client", "admin"), getContracts);

/**
 * @openapi
 * /api/contracts:
 *   post:
 *     summary: Create contract
 *     tags: [Contracts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Contract created
 */
router.post("/", requireAuth, requireRole("client", "admin"), withIdempotency, postContract);

/**
 * @openapi
 * /api/contracts/{id}:
 *   patch:
 *     summary: Update contract
 *     tags: [Contracts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Contract updated
 */
router.patch("/:id", requireAuth, requireRole("client", "admin"), patchContract);

/**
 * @openapi
 * /api/contracts/{id}/archive:
 *   post:
 *     summary: Archive contract
 *     tags: [Contracts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Contract archived
 */
router.post("/:id/archive", requireAuth, requireRole("client", "admin"), postArchiveContract);

/**
 * @openapi
 * /api/contracts/{id}:
 *   delete:
 *     summary: Delete contract
 *     tags: [Contracts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Contract deleted
 */
router.delete("/:id", requireAuth, requireRole("client", "admin"), removeContract);

export default router;
