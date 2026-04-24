import type { Request, Response } from "express";
import { db } from "../config/db.js";
import { ok } from "../lib/api-response.js";

export async function getReadiness(req: Request, res: Response) {
  const dbCheck = await db.from("companies").select("id", { count: "exact", head: true });

  if (dbCheck.error) {
    return res.status(503).json({
      success: false,
      error: {
        code: "NOT_READY",
        message: "Database not reachable"
      },
      request_id: req.requestId
    });
  }

  return res.json(
    ok(
      {
        ready: true,
        database: "ok"
      },
      undefined,
      req.requestId
    )
  );
}
