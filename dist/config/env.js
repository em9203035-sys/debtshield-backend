import dotenv from "dotenv";
import { z } from "zod";
dotenv.config();
const envSchema = z.object({
    PORT: z.coerce.number().default(8080),
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    SUPABASE_URL: z.string().url(),
    SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
    STRIPE_SECRET_KEY: z.string().min(1),
    STRIPE_WEBHOOK_SECRET: z.string().min(1),
    APP_BASE_URL: z.string().url(),
    CRON_SECRET: z.string().min(1),
    SESSION_SECRET: z.string().min(16),
    RESEND_API_KEY: z.string().min(1),
    EMAIL_FROM: z.string().email(),
    FRONTEND_URL: z.string().url()
});
export const env = envSchema.parse(process.env);
