import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(8080),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  APP_BASE_URL: z.string().url().default("http://localhost:8080"),
  FRONTEND_URL: z.string().url().default("http://localhost:3000"),
  SESSION_SECRET: z.string().min(8).default("dev_session_secret"),
  CRON_SECRET: z.string().min(4).default("dev_cron_secret"),
  STRIPE_SECRET_KEY: z.string().default("test_key"),
  STRIPE_WEBHOOK_SECRET: z.string().default("test_secret"),
  RESEND_API_KEY: z.string().default("test_resend"),
  EMAIL_FROM: z.string().email().default("test@example.com"),
  ADMIN_EMAILS: z.string().default("")
});

export const env = envSchema.parse(process.env);
