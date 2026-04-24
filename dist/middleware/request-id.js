import crypto from "crypto";
export function requestIdMiddleware(req, res, next) {
    const incoming = req.header("X-Request-Id");
    const requestId = incoming || crypto.randomUUID();
    req.requestId = requestId;
    res.setHeader("X-Request-Id", requestId);
    next();
}
