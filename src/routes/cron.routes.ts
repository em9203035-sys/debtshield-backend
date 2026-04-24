import { Router } from "express";

const router = Router();

router.post("/process-overdue", async (_req, res) => {
  res.status(200).json({ success: true, data: { processed: true } });
});

export default router;
