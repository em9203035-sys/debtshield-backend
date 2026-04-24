import client from "prom-client";
export const register = new client.Registry();
client.collectDefaultMetrics({ register });
export const httpRequestDuration = new client.Histogram({
    name: "http_request_duration_ms",
    help: "Duration of HTTP requests in ms",
    labelNames: ["method", "route", "status_code"],
    buckets: [25, 50, 100, 200, 400, 800, 1500, 3000]
});
export const emailsSentCounter = new client.Counter({
    name: "emails_sent_total",
    help: "Total emails sent"
});
export const emailsFailedCounter = new client.Counter({
    name: "emails_failed_total",
    help: "Total failed email sends"
});
export const escalationsCreatedCounter = new client.Counter({
    name: "escalations_created_total",
    help: "Total escalations created"
});
export const failedJobRetriesCounter = new client.Counter({
    name: "failed_job_retries_total",
    help: "Total retry attempts for failed jobs",
    labelNames: ["job_type"]
});
export const webhookRetriesCounter = new client.Counter({
    name: "webhook_retries_total",
    help: "Total retry attempts for webhook events",
    labelNames: ["provider", "event_type"]
});
export const workerHeartbeatGauge = new client.Gauge({
    name: "worker_heartbeat_age_seconds",
    help: "Age in seconds of latest worker heartbeat",
    labelNames: ["worker_name", "status"]
});
register.registerMetric(httpRequestDuration);
register.registerMetric(emailsSentCounter);
register.registerMetric(emailsFailedCounter);
register.registerMetric(escalationsCreatedCounter);
register.registerMetric(failedJobRetriesCounter);
register.registerMetric(webhookRetriesCounter);
register.registerMetric(workerHeartbeatGauge);
