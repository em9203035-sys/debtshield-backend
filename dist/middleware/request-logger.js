import { logger } from "../lib/logger.js";
export function requestLogger(req, res, next) {
    const start = Date.now();
    res.on("finish", () => {
        logger.info("HTTP request", {
            request_id: req.requestId,
            method: req.method,
            path: req.originalUrl,
            status_code: res.statusCode,
            duration_ms: Date.now() - start,
            user_id: req.auth?.userId ?? null,
            role: req.auth?.role ?? null
        });
    });
    next();
}
