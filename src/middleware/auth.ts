import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ success: false, error: "Unauthorized" });
  }

  try {
    const payload = jwt.verify(token, env.SESSION_SECRET);
    (req as any).user = payload;
    (req as any).auth = {
      userId: (payload as any).sub,
      email: (payload as any).email,
      role: (payload as any).role,
      companyId: (payload as any).company_id ?? null
    };
    next();
  } catch {
    return res.status(401).json({ success: false, error: "Invalid token" });
  }
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const role = (req as any).user?.role ?? (req as any).auth?.role;
    if (!role || !roles.includes(role)) {
      return res.status(403).json({ success: false, error: "Forbidden" });
    }
    next();
  };
}
