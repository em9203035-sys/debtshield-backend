import { Router } from "express";
import { postRecoveryIntake } from "../controllers/recovery-intake.controller.js";
const router = Router();
router.post("/", postRecoveryIntake);
export default router;
