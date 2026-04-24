import { db } from "../config/db.js";

export async function enqueueFailedJob(input: {
  job_type: string;
  payload: Record<string, unknown>;
  error_message: string;
  max_retries?: number;
}) {
  const { data, error } = await db
    .from("failed_jobs")
    .insert({
      job_type: input.job_type,
      payload: input.payload,
      error_message: input.error_message,
      max_retries: input.max_retries ?? 5,
      status: "pending",
      next_retry_at: new Date().toISOString()
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function getRetryableJobs(limit = 25) {
  const now = new Date().toISOString();

  const { data, error } = await db
    .from("failed_jobs")
    .select("*")
    .eq("status", "pending")
    .lt("next_retry_at", now)
    .order("created_at", { ascending: true })
    .limit(limit);

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function markJobProcessing(jobId: string) {
  await db.from("failed_jobs").update({
    status: "processing",
    updated_at: new Date().toISOString()
  }).eq("id", jobId);
}

export async function markJobCompleted(jobId: string) {
  await db.from("failed_jobs").update({
    status: "completed",
    updated_at: new Date().toISOString()
  }).eq("id", jobId);
}

export async function markJobFailed(job: {
  id: string;
  retry_count: number;
  max_retries: number;
}, errorMessage: string) {
  const retryCount = job.retry_count + 1;
  const nextDelayMinutes = Math.min(2 ** retryCount, 60);

  await db.from("failed_jobs").update({
    status: retryCount >= job.max_retries ? "dead" : "pending",
    retry_count: retryCount,
    error_message: errorMessage,
    next_retry_at: new Date(Date.now() + nextDelayMinutes * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString()
  }).eq("id", job.id);
}
