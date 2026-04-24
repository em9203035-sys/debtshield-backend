import { hashRequestBody } from "../lib/request-hash.js";
import { getIdempotentResponse, saveIdempotentResponse } from "../services/idempotency.service.js";
export async function withIdempotency(req, res, next) {
    try {
        const key = req.header("Idempotency-Key");
        if (!key) {
            return next();
        }
        const route = `${req.method}:${req.baseUrl}${req.path}`;
        const requestHash = hashRequestBody(req.body);
        const existing = await getIdempotentResponse(key, route, requestHash);
        if (existing) {
            return res.status(existing.status).json(existing.body);
        }
        const originalJson = res.json.bind(res);
        res.json = ((body) => {
            void saveIdempotentResponse({
                key,
                route,
                requestHash,
                responseStatus: res.statusCode || 200,
                responseBody: body
            });
            return originalJson(body);
        });
        return next();
    }
    catch (error) {
        return next(error);
    }
}
