import express from "express";
import cors from "cors";
import morgan from "morgan";

import recoveryIntakeRoutes from "./routes/recovery-intake.routes.js";
import partnerApplicationRoutes from "./routes/partner-application.routes.js";
import documentUploadRoutes from "./routes/document-upload.routes.js";
import recoveryIntakeAdminRoutes from "./routes/recovery-intake-admin.routes.js";
import partnerApplicationAdminRoutes from "./routes/partner-application-admin.routes.js";
import adminNotesRoutes from "./routes/admin-notes.routes.js";
import recoveryMonitoringRoutes from "./routes/recovery-monitoring.routes.js";

export const app = express();

app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ success: true, data: { ok: true } });
});

app.get("/ready", (_req, res) => {
  res.status(200).json({ success: true, data: { ready: true } });
});

app.use("/api/recovery-intake", recoveryIntakeRoutes);
app.use("/api/partners/apply", partnerApplicationRoutes);
app.use("/api/documents", documentUploadRoutes);
app.use("/api/admin/recovery-intakes", recoveryIntakeAdminRoutes);
app.use("/api/admin/partner-applications", partnerApplicationAdminRoutes);
app.use("/api/admin/notes", adminNotesRoutes);
app.use("/api/admin", recoveryMonitoringRoutes);
