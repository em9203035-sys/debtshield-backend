import { Router } from "express";
import { postBootstrap, postLogin } from "../controllers/auth.controller.js";

const router = Router();

/**
 * @openapi
 * /api/auth/bootstrap:
 *   post:
 *     summary: Bootstrap a company and first user
 *     tags:
 *       - Auth
 *     responses:
 *       201:
 *         description: Bootstrapped successfully
 */
router.post("/bootstrap", postBootstrap);

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Email login
 *     tags:
 *       - Auth
 *     responses:
 *       200:
 *         description: Login success
 */
router.post("/login", postLogin);

export default router;
