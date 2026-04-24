import { Router } from "express";
import { postCheckoutSession } from "../controllers/payments.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.post(
  "/create-checkout-session",
  requireAuth,
  requireRole("client", "admin"),
  postCheckoutSession
);

export default router;
