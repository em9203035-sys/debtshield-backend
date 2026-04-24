import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  getCompany,
  getCompanyMembers,
  patchCompany,
  postCompanyMember
} from "../controllers/company.controller.js";

const router = Router();

router.get("/", requireAuth, requireRole("client", "admin"), getCompany);
router.patch("/", requireAuth, requireRole("admin"), patchCompany);
router.get("/members", requireAuth, requireRole("client", "admin"), getCompanyMembers);
router.post("/members", requireAuth, requireRole("admin"), postCompanyMember);

export default router;
