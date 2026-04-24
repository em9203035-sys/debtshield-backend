import { Router } from "express";
import {
  getCounterparties,
  patchCounterparty,
  postCounterparty,
  removeCounterparty
} from "../controllers/counterparties.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { withIdempotency } from "../middleware/idempotency.js";

const router = Router();

/**
 * @openapi
 * /api/counterparties:
 *   get:
 *     summary: List counterparties
 *     tags: [Counterparties]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Counterparty list
 */
router.get("/", requireAuth, requireRole("client", "admin"), getCounterparties);

/**
 * @openapi
 * /api/counterparties:
 *   post:
 *     summary: Create counterparty
 *     tags: [Counterparties]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CounterpartyCreateRequest'
 *     responses:
 *       201:
 *         description: Counterparty created
 */
router.post("/", requireAuth, requireRole("client", "admin"), withIdempotency, postCounterparty);

/**
 * @openapi
 * /api/counterparties/{id}:
 *   patch:
 *     summary: Update counterparty
 *     tags: [Counterparties]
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
 *         description: Counterparty updated
 */
router.patch("/:id", requireAuth, requireRole("client", "admin"), patchCounterparty);

/**
 * @openapi
 * /api/counterparties/{id}:
 *   delete:
 *     summary: Delete counterparty
 *     tags: [Counterparties]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Counterparty deleted
 */
router.delete("/:id", requireAuth, requireRole("client", "admin"), removeCounterparty);

export default router;
