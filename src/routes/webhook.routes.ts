import { Router } from "express";
import express from "express";
import { stripeWebhook, externalCallbackWebhook } from "../controllers/webhook.controller.js";

const router = Router();

router.post("/stripe", express.raw({ type: "application/json" }), stripeWebhook);
router.post("/external", express.json(), externalCallbackWebhook);

export default router;
