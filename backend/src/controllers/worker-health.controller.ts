import type { Request, Response } from "express";
import { ok } from "../lib/api-response.js";
import { listWorkerHeartbeats } from "../services/worker-health.service.js";

export async function getWorkerHealth(req: Request, res: Response) {
  const items = await listWorkerHeartbeats();
  res.json(ok(items, undefined, req.requestId));
}
