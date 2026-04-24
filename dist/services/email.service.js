import { resend } from "../config/email.js";
import { env } from "../config/env.js";
import { enqueueFailedJob } from "./job-queue.service.js";
import { emailsFailedCounter, emailsSentCounter } from "../observability/metrics.js";
export async function sendEmail(input) {
    try {
        const { error } = await resend.emails.send({
            from: env.EMAIL_FROM,
            to: input.to,
            subject: input.subject,
            html: input.html
        });
        if (error)
            throw new Error(error.message);
        emailsSentCounter.inc();
    }
    catch (error) {
        emailsFailedCounter.inc();
        const message = error instanceof Error ? error.message : "Unknown email error";
        await enqueueFailedJob({
            job_type: "send_email",
            payload: input,
            error_message: message
        });
        throw error;
    }
}
