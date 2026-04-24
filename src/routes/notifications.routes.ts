import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  getMyNotifications,
  postMarkNotificationRead
} from "../controllers/notifications.controller.js";

const router = Router();

router.get("/me", requireAuth, getMyNotifications);
router.post("/mark-read", requireAuth, postMarkNotificationRead);

export default router;
