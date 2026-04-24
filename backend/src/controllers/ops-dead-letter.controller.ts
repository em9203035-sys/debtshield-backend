import type { Request, Response } from "express";
import { db } from "../config/db.js";
import { ok } from "../lib/api-response.js";

export async function getDeadLetterSummary(req: Request, res: Response) {
  const [failedJobs, failedWebhooks] = await Promise.all([
    db.from("failed_jobs").select("*", { count: "exact", head: true }).eq("status", "dead"),
    db.from("webhook_events").select("*", { count: "exact", head: true }).not("last_error", "is", null)
  ]);

  res.json(
    ok(
      {
        dead_failed_jobs: failedJobs.count ?? 0,
        dead_or_failed_webhooks: failedWebhooks.count ?? 0
      },
      undefined,
      req.requestId
    )
  );
}
