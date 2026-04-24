import crypto from "crypto";
import { env } from "../config/env.js";

export function sha256(value: string) {
  return crypto.createHmac("sha256", env.SESSION_SECRET).update(value).digest("hex");
}

export function generateToken() {
  return crypto.randomBytes(32).toString("hex");
}
