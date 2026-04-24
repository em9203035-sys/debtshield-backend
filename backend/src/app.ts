import express from "express";
import cors from "cors";
import morgan from "morgan";

import authRouter from "./routes/auth.routes.js";
import sessionRouter from "./routes/session.routes.js";
import contractsRouter from "./routes/contracts.routes.js";
import counterpartiesRouter from "./routes/counterparties.routes.js";
import counterpartySearchRouter from "./routes/counterparty-search.routes.js";
import invoicesRouter from "./routes/invoices.routes.js";
import paymentsRouter from "./routes/payments.routes.js";
import escalationsRouter from "./routes/escalations.routes.js";
import partnersRouter from "./routes/partners.routes.js";
import partnerWorkRouter from "./routes/partner-work.routes.js";
import riskRouter from "./routes/risk.routes.js";
import webhookRouter from "./routes/webhook.routes.js";
import cronRouter from "./routes/cron.routes.js";
import notificationsRouter from "./routes/notifications.routes.js";
import adminRouter from "./routes/admin.routes.js";
import companyRouter from "./routes/company.routes.js";
import storageRouter from "./routes/storage.routes.js";
import analyticsRouter from "./routes/analytics.routes.js";
import auditRouter from "./routes/audit.routes.js";
import templatesRouter from "./routes/templates.routes.js";
import chartsRouter from "./routes/charts.routes.js";
import exportRouter from "./routes/export.routes.js";
import docsRouter from "./routes/docs.routes.js";
import { errorHandler } from "./middleware/error-handler.js";
import { apiRateLimit, authRateLimit } from "./middleware/rate-limit.js";
import templatesRouter from "./routes/templates.routes.js";
import contractGenerationRouter from "./routes/contract-generation.routes.js";
import counterpartySearchRouter from "./routes/counterparty-search.routes.js";
import chartsRouter from "./routes/charts.routes.js";
import exportRouter from "./routes/export.routes.js";
import sessionRouter from "./routes/session.routes.js";
import metricsRouter from "./routes/metrics.routes.js";
import { metricsMiddleware } from "./middleware/metrics.js";
import metricsRouter from "./routes/metrics.routes.js";
import { metricsMiddleware } from "./middleware/metrics.js";
import esignRouter from "./routes/esign.routes.js";
import partnerDashboardRouter from "./routes/partner-dashboard.routes.js";
import metricsRouter from "./routes/metrics.routes.js";
import failedJobsOpsRouter from "./routes/ops-failed-jobs.routes.js";
import webhooksOpsRouter from "./routes/ops-webhooks.routes.js";
import deadLetterOpsRouter from "./routes/ops-dead-letter.routes.js";
import workerHealthRouter from "./routes/worker-health.routes.js";
import readinessRouter from "./routes/readiness.routes.js";

import { errorHandler } from "./middleware/error-handler.js";
import { apiRateLimit, authRateLimit } from "./middleware/rate-limit.js";
import { metricsMiddleware } from "./middleware/metrics.js";
import { requestIdMiddleware } from "./middleware/request-id.js";
import { requestLogger } from "./middleware/request-logger.js";

export const app = express();

app.use(cors());
app.use(morgan("dev"));

app.use("/webhooks", webhookRouter);

app.use(express.json());
app.use(apiRateLimit);

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/docs", docsRouter);

app.use("/api/auth", authRateLimit, authRouter);
app.use("/api/session", sessionRouter);
app.use("/api/contracts", contractsRouter);
app.use("/api/templates", templatesRouter);
app.use("/api/counterparties", counterpartiesRouter);
app.use("/api/counterparty-search", counterpartySearchRouter);
app.use("/api/invoices", invoicesRouter);
app.use("/api/payments", paymentsRouter);
app.use("/api/escalations", escalationsRouter);
app.use("/api/partners", partnersRouter);
app.use("/api/partner", partnerWorkRouter);
app.use("/api/risk", riskRouter);
app.use("/api/cron", cronRouter);
app.use("/api/notifications", notificationsRouter);
app.use("/api/admin", adminRouter);
app.use("/api/company", companyRouter);
app.use("/api/storage", storageRouter);
app.use("/api/analytics", analyticsRouter);
app.use("/api/charts", chartsRouter);
app.use("/api/audit", auditRouter);
app.use("/api/exports", exportRouter);
app.use("/api/session", sessionRouter);
app.use("/api/templates", templatesRouter);
app.use("/api/contracts/generate", contractGenerationRouter);
app.use("/api/counterparty-search", counterpartySearchRouter);
app.use("/api/charts", chartsRouter);
app.use("/api/exports", exportRouter);
app.use(metricsMiddleware);
app.use("/metrics", metricsRouter);
app.use(metricsMiddleware);
app.use("/metrics", metricsRouter);
app.use("/api/esign", esignRouter);
app.use("/api/partner", partnerDashboardRouter);
app.use("/metrics", metricsRouter);
app.use("/api/admin/failed-jobs", failedJobsOpsRouter);
app.use("/api/admin/webhooks", webhooksOpsRouter);
app.use("/api/admin/dead-letter", deadLetterOpsRouter);
app.use("/api/admin/workers", workerHealthRouter);
app.use("/ready", readinessRouter);

app.use(errorHandler);

