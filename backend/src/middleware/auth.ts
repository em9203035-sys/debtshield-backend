import type { NextFunction, Request, Response } from "express";
import { getSessionUser } from "../services/auth.service.js";
import { fail } from "../lib/api-response.js";
import { UnauthorizedError, ForbiddenError } from "../lib/app-error.js";

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
      throw new UnauthorizedError("Missing or invalid authorization header");
    }

    const token = header.slice("Bearer ".length).trim();
    const user = await getSessionUser(token);

    req.auth = {
      userId: user.id,
      companyId: user.company_id,
      role: user.role,
      email: user.email
    };

    return next();
  } catch (error) {
    return next(error);
  }
}

export function requireRole(...roles: Array<"client" | "partner" | "admin">) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (!req.auth) {
        throw new UnauthorizedError();
      }

      if (!roles.includes(req.auth.role)) {
        throw new ForbiddenError("Insufficient role");
      }

      return next();
    } catch (error) {
      return next(error);
    }
  };
}
