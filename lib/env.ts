import { z } from "zod";

const serverEnvSchema = z.object({
  DATABASE_URL: z
    .string()
    .url()
    .default("postgresql://orbit:orbit@localhost:5432/orbit?schema=public"),
  AUTH_SECRET: z
    .string()
    .min(16)
    .default("orbit-craft-local-development-secret-change-me-please"),
  ADMIN_EMAIL: z.string().email().default("admin@orbitcraft.example"),
  ADMIN_PASSWORD: z.string().min(8).default("ChangeMe123!"),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
  SMTP_SECURE: z.enum(["true", "false"]).default("false"),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  SMTP_FROM: z.string().default("Orbit Craft <hello@orbitcraft.example>"),
  ADMIN_NOTIFICATION_EMAIL: z.string().email().optional(),
  LOG_LEVEL: z.string().optional(),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | undefined;

export function getServerEnv(): ServerEnv {
  if (!cachedEnv) {
    const parsed = serverEnvSchema.safeParse(process.env);
    if (!parsed.success) {
      throw new Error(
        `Invalid server environment: ${parsed.error.issues.map((issue) => issue.path.join(".")).join(", ")}`,
      );
    }
    cachedEnv = parsed.data;
  }
  return cachedEnv;
}
