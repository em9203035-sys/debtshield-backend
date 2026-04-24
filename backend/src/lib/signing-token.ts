import crypto from "crypto";
import { env } from "../config/env.js";

export function generateSigningToken() {
  return crypto.randomBytes(24).toString("hex");
}

export function hashSigningToken(token: string) {
  return crypto.createHmac("sha256", env.SESSION_SECRET).update(token).digest("hex");
}
