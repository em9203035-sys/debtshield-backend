export class AppError extends Error {
    statusCode;
    code;
    details;
    constructor(statusCode, code, message, details) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;
    }
}
export class BadRequestError extends AppError {
    constructor(message = "Bad request", details) {
        super(400, "BAD_REQUEST", message, details);
    }
}
export class UnauthorizedError extends AppError {
    constructor(message = "Unauthorized", details) {
        super(401, "UNAUTHORIZED", message, details);
    }
}
export class ForbiddenError extends AppError {
    constructor(message = "Forbidden", details) {
        super(403, "FORBIDDEN", message, details);
    }
}
export class NotFoundError extends AppError {
    constructor(message = "Not found", details) {
        super(404, "NOT_FOUND", message, details);
    }
}
export class ConflictError extends AppError {
    constructor(message = "Conflict", details) {
        super(409, "CONFLICT", message, details);
    }
}
export class InternalServerError extends AppError {
    constructor(message = "Internal server error", details) {
        super(500, "INTERNAL_SERVER_ERROR", message, details);
    }
}
