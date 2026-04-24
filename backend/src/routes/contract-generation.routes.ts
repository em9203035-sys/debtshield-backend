import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { postGenerateContract } from "../controllers/contract-generation.controller.js";

const router = Router();

router.post("/", requireAuth, requireRole("client", "admin"), postGenerateContract);

export default router;
