import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/", (_req, res) => {
  res.status(200).json({ success: true, data: { admin: true } });
});

export default router;
