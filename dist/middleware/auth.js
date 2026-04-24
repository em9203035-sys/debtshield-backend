import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
export function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
    if (!token) {
        return res.status(401).json({ success: false, error: "Unauthorized" });
    }
    try {
        const payload = jwt.verify(token, env.SESSION_SECRET);
        req.user = payload;
        req.auth = {
            userId: payload.sub,
            email: payload.email,
            role: payload.role,
            companyId: payload.company_id ?? null
        };
        next();
    }
    catch {
        return res.status(401).json({ success: false, error: "Invalid token" });
    }
}
export function requireRole(...roles) {
    return (req, res, next) => {
        const role = req.user?.role ?? req.auth?.role;
        if (!role || !roles.includes(role)) {
            return res.status(403).json({ success: false, error: "Forbidden" });
        }
        next();
    };
}
