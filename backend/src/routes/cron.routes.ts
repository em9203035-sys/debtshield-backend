import { Router } from "express";
import { env } from "../config/env.js";
import { processOverdueInvoices } from "../jobs/process-overdue.js";

const router = Router();

router.post("/process-overdue", async (req, res) => {
  const authHeader = req.headers.authorization;
  const expected = `Bearer ${env.CRON_SECRET}`;

  if (authHeader !== expected) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const result = await processOverdueInvoices();
  return res.json(result);
});

export default router;
