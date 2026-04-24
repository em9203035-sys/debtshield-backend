import {
  getRetryableJobs,
  markJobCompleted,
  markJobFailed,
  markJobProcessing
} from "../../services/job-queue.service.js";
import { sendEmail } from "../../services/email.service.js";
import { failedJobRetriesCounter } from "../../observability/metrics.js";

export async function runRetryFailedJobsJob() {
  const jobs = await getRetryableJobs();

  for (const job of jobs) {
    try {
      await markJobProcessing(job.id);
      failedJobRetriesCounter.inc({ job_type: job.job_type });

      if (job.job_type === "send_email") {
        await sendEmail(job.payload as {
          to: string;
          subject: string;
          html: string;
        });
      }

      await markJobCompleted(job.id);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Retry failed";
      await markJobFailed(job, message);
    }
  }

  return { processed: jobs.length };
}
