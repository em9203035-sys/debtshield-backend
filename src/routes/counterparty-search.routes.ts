import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  getCounterpartySearch,
  postCounterpartyDedupe
} from "../controllers/counterparty-search.controller.js";

const router = Router();

router.get("/", requireAuth, requireRole("client", "admin"), getCounterpartySearch);
router.post("/dedupe", requireAuth, requireRole("client", "admin"), postCounterpartyDedupe);

export default router;
