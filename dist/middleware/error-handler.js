import { ZodError } from "zod";
import { AppError } from "../lib/app-error.js";
import { fail } from "../lib/api-response.js";
import { logger } from "../lib/logger.js";
export function errorHandler(err, req, res, _next) {
    const requestId = req.requestId;
    if (err instanceof ZodError) {
        logger.warn("Validation error", {
            request_id: requestId,
            path: req.path,
            issues: err.issues
        });
        return res
            .status(400)
            .json(fail("VALIDATION_ERROR", "Validation failed", err.issues, requestId));
    }
    if (err instanceof AppError) {
        logger.warn("Application error", {
            request_id: requestId,
            path: req.path,
            code: err.code,
            message: err.message,
            details: err.details
        });
        return res
            .status(err.statusCode)
            .json(fail(err.code, err.message, err.details, requestId));
    }
    const message = err instanceof Error ? err.message : "Unknown error";
    logger.error("Unhandled error", {
        request_id: requestId,
        path: req.path,
        message
    });
    return res
        .status(500)
        .json(fail("INTERNAL_SERVER_ERROR", "Internal server error", undefined, requestId));
}
