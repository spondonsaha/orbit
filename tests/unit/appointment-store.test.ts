import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

type Store = typeof import("@/lib/appointment-store");

describe("createAppointmentFallback", () => {
  let dir: string;
  let createAppointmentFallback: Store["createAppointmentFallback"];
  const date = new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10);

  beforeAll(async () => {
    dir = await fs.mkdtemp(path.join(os.tmpdir(), "orbit-appointments-"));
    process.env.APPOINTMENT_STORE_PATH = path.join(dir, "appointments.json");
    ({ createAppointmentFallback } = await import("@/lib/appointment-store"));
  });

  afterAll(async () => {
    await fs.rm(dir, { recursive: true, force: true });
    delete process.env.APPOINTMENT_STORE_PATH;
  });

  const input = (overrides: Partial<Parameters<Store["createAppointmentFallback"]>[0]> = {}) => ({
    projectId: "seed-rupkotha",
    fullName: "Test User",
    phone: "01712345678",
    email: "",
    interest: "SHARES" as const,
    preferredDate: date,
    preferredTime: "10:00",
    consentGiven: true,
    ipHash: "test-hash",
    userAgent: "vitest",
    ...overrides,
  });

  it("stores an appointment when the database is unavailable", async () => {
    const result = await createAppointmentFallback(input());
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.referenceCode).toMatch(/^OC-\d{4}-\d{6}$/);
  });

  it("enforces per-slot capacity", async () => {
    await createAppointmentFallback(input({ preferredTime: "11:00", fullName: "User Two" }));
    await createAppointmentFallback(input({ preferredTime: "11:00", fullName: "User Three" }));
    await createAppointmentFallback(input({ preferredTime: "11:00", fullName: "User Four" }));
    const result = await createAppointmentFallback(
      input({ preferredTime: "11:00", fullName: "User Five" }),
    );
    expect(result).toEqual({ ok: false, message: "That time just filled up. Please choose another." });
  });

  it("rejects unknown projects", async () => {
    const result = await createAppointmentFallback(input({ projectId: "missing-project" }));
    expect(result.ok).toBe(false);
  });
});
