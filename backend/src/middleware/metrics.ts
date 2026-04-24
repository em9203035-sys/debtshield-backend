import type { NextFunction, Request, Response } from "express";
import { httpRequestDuration } from "../observability/metrics.js";

export function metricsMiddleware(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;
    const route = req.route?.path || req.path || "unknown";

    httpRequestDuration.observe(
      {
        method: req.method,
        route,
        status_code: String(res.statusCode)
      },
      duration
    );
  });

  next();
}
