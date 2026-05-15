import { Request, Response, NextFunction } from "express";
import { supabaseAdmin } from "../lib/supabase/admin.js";
import { env } from "../config/env.js";

declare global {
  namespace Express {
    interface Request {
      authUser?: {
        id: string;
        email?: string;
      };
    }
  }
}

export async function requireSupabaseAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";

  if (!token) {
    return res.status(401).json({
      success: false,
      error: "Missing authorization token"
    });
  }

  const { data, error } = await supabaseAdmin.auth.getUser(token);

  if (error || !data.user) {
    return res.status(401).json({
      success: false,
      error: "Invalid or expired session"
    });
  }

  req.authUser = {
    id: data.user.id,
    email: data.user.email || undefined
  };

  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const allowed = env.ADMIN_EMAILS
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

  const email = req.authUser?.email?.toLowerCase();

  if (!email || !allowed.includes(email)) {
    return res.status(403).json({
      success: false,
      error: "Admin access required"
    });
  }

  next();
}
