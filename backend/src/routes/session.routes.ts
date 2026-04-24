import { Router } from "express";
import { postLogout, postRefreshToken, postLogoutAll } from "../controllers/session.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/refresh", postRefreshToken);
router.post("/logout", postLogout);
router.post("/logout-all", requireAuth, postLogoutAll);

export default router;
