import { Router } from "express";
import {
  getRisk,
  recomputeRisk
} from "../controllers/risk.controller.js";

const router = Router();

router.get("/", getRisk);
router.post("/recompute", recomputeRisk);

export default router;
