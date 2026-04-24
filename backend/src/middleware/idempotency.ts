import type { NextFunction, Request, Response } from "express";
import { hashRequestBody } from "../lib/request-hash.js";
import { getIdempotentResponse, saveIdempotentResponse } from "../services/idempotency.service.js";

export async function withIdempotency(req: Request, res: Response, next: NextFunction) {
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

    res.json = ((body: unknown) => {
      void saveIdempotentResponse({
        key,
        route,
        requestHash,
        responseStatus: res.statusCode || 200,
        responseBody: body
      });

      return originalJson(body);
    }) as typeof res.json;

    return next();
  } catch (error) {
    return next(error);
  }
}
