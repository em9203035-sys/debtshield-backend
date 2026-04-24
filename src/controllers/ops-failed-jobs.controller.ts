import type { Request, Response } from "express";
import { z } from "zod";
import { parsePagination } from "../lib/pagination.js";
import { ok } from "../lib/api-response.js";
import {
  deadLetterJob,
  listFailedJobs,
  retryFailedJob
} from "../services/ops-failed-jobs.service.js";

export async function getFailedJobs(req: Request, res: Response) {
  const { page, page_size } = parsePagination(req.query as Record<string, unknown>);
  const status =
    typeof req.query.status === "string"
      ? (req.query.status as "pending" | "processing" | "completed" | "dead")
      : undefined;
  const job_type = typeof req.query.job_type === "string" ? req.query.job_type : undefined;

  const result = await listFailedJobs({ status, job_type, page, page_size });
  res.json(ok(result.items, { total: result.total, page, page_size }, req.requestId));
}

export async function postRetryFailedJob(req: Request, res: Response) {
  const body = z.object({
    job_id: z.string().uuid()
  }).parse(req.body);

  const result = await retryFailedJob(body.job_id);
  res.json(ok(result, undefined, req.requestId));
}

export async function postDeadLetterJob(req: Request, res: Response) {
  const body = z.object({
    job_id: z.string().uuid()
  }).parse(req.body);

  const result = await deadLetterJob(body.job_id);
  res.json(ok(result, undefined, req.requestId));
}
