import crypto from "crypto";
import { runProcessOverdueJob } from "./jobs/process-overdue.job.js";
import { runProcessSlaJob } from "./jobs/process-sla.job.js";
import { runRetryFailedJobsJob } from "./jobs/retry-failed-jobs.job.js";
import { runRetryWebhooksJob } from "./jobs/retry-webhooks.job.js";
import { heartbeatWorker } from "../services/worker-health.service.js";
import { acquireCronLock, releaseCronLock } from "../services/cron-lock.service.js";
import { logger } from "../lib/logger.js";

const workerId = `worker-${crypto.randomUUID()}`;
const workerName = "primary-worker";

async function runLockedJob(
  jobName: string,
  fn: () => Promise<unknown>,
  ttlSeconds = 240
) {
  const acquired = await acquireCronLock({
    job_name: jobName,
    worker_id: workerId,
    ttl_seconds: ttlSeconds
  });

  if (!acquired) {
    logger.info("Cron lock not acquired", { job_name: jobName, worker_id: workerId });
    return;
  }

  try {
    await fn();
  } finally {
    await releaseCronLock(jobName, workerId);
  }
}

async function cycle() {
  await heartbeatWorker({
    worker_name: workerName,
    status: "healthy",
    metadata: { worker_id: workerId, phase: "cycle_start" }
  });

  await runLockedJob("process_overdue_invoices", async () => {
    await runProcessOverdueJob();
  });

  await runLockedJob("process_assignment_sla", async () => {
    await runProcessSlaJob();
  });

  await runLockedJob("retry_failed_jobs", async () => {
    await runRetryFailedJobsJob();
  });

  await runLockedJob("retry_webhooks", async () => {
    await runRetryWebhooksJob();
  });

  await heartbeatWorker({
    worker_name: workerName,
    status: "healthy",
    metadata: { worker_id: workerId, phase: "cycle_complete" }
  });
}

async function main() {
  logger.info("Worker started", { worker_name: workerName, worker_id: workerId });

  await cycle();

  setInterval(async () => {
    try {
      await cycle();
    } catch (error) {
      logger.error("Worker cycle failed", {
        worker_name: workerName,
        worker_id: workerId,
        error: error instanceof Error ? error.message : "Unknown error"
      });

      await heartbeatWorker({
        worker_name: workerName,
        status: "degraded",
        metadata: {
          worker_id: workerId,
          error: error instanceof Error ? error.message : "Unknown error"
        }
      });
    }
  }, 5 * 60 * 1000);
}

main().catch(async (error) => {
  logger.error("Worker failed to start", {
    worker_name: workerName,
    worker_id: workerId,
    error: error instanceof Error ? error.message : "Unknown error"
  });

  await heartbeatWorker({
    worker_name: workerName,
    status: "stopped",
    metadata: {
      worker_id: workerId,
      error: error instanceof Error ? error.message : "Unknown error"
    }
  });

  process.exit(1);
});
