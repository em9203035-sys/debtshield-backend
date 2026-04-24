import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  getTemplates,
  postRenderTemplate,
  postTemplate
} from "../controllers/templates.controller.js";

const router = Router();

router.get("/", requireAuth, requireRole("client", "admin"), getTemplates);
router.post("/", requireAuth, requireRole("admin"), postTemplate);
router.post("/render", requireAuth, requireRole("client", "admin"), postRenderTemplate);

export default router;
