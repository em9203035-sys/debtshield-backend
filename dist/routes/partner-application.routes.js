import { Router } from "express";
import { postPartnerApplication } from "../controllers/partner-application.controller.js";
const router = Router();
router.post("/", postPartnerApplication);
export default router;
