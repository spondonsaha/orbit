import pino from "pino";

export const logger = pino({
  level: process.env.LOG_LEVEL ?? (process.env.NODE_ENV === "development" ? "debug" : "info"),
  redact: {
    paths: [
      "password",
      "passwordHash",
      "*.password",
      "*.passwordHash",
      "email",
      "phone",
      "ip",
      "ipHash",
      "authorization",
      "cookie",
      "*.authorization",
      "*.cookie",
    ],
    censor: "[redacted]",
  },
});

export function logError(message: string, error: unknown): void {
  const detail = error instanceof Error ? { name: error.name, message: error.message } : { error };
  logger.error({ ...detail }, message);
}
