import dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ path: process.env.NODE_ENV === "production" ? ".env" : "../.env" });
dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(8080),
  DATABASE_URL: z.string().min(1),
  API_BASE_URL: z.string().url().default("http://localhost:8080"),
  CLIENT_URL: z.string().url().default("http://localhost:5173"),
  CLIENT_URLS: z.string().optional(),
  JWT_SECRET: z.string().min(24),
  ENCRYPTION_KEY: z.string().min(32),
  GITHUB_CLIENT_ID: z.string().min(1),
  GITHUB_CLIENT_SECRET: z.string().min(1),
  GITHUB_WEBHOOK_SECRET: z.string().min(12),
  GITHUB_WEBHOOK_CALLBACK_URL: z.string().url().optional(),
  SLACK_RETRY_ATTEMPTS: z.coerce.number().default(3),
  GEMINI_API_KEY: z.string().optional()
});

export const env = envSchema.parse(process.env);
