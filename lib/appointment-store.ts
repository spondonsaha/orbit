import { promises as fs } from "node:fs";
import path from "node:path";
import { SEED_PROJECTS, SLOT_TIMES } from "./site-data";
import { nextReferenceCode } from "./slots";

export type AppointmentFallbackInput = {
  projectId: string;
  fullName: string;
  phone: string;
  email: string | null;
  interest: "SHARES" | "FLATS" | "PLOTS";
  preferredDate: string;
  preferredTime: string;
  consentGiven: boolean;
  ipHash: string;
  userAgent: string | null;
};

export type StoredAppointment = AppointmentFallbackInput & {
  referenceCode: string;
  projectName: string;
  status: "PENDING" | "CONTACTED" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
  createdAt: string;
  adminNotes?: string | null;
};

type FallbackResult =
  | { ok: true; referenceCode: string; projectName: string }
  | { ok: false; message: string };

const STORE_PATH =
  process.env.APPOINTMENT_STORE_PATH ?? path.join(process.cwd(), ".data", "appointments.json");
const DEFAULT_MAX_BOOKINGS = 3;
let queue: Promise<unknown> = Promise.resolve();

async function readAppointments(): Promise<StoredAppointment[]> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredAppointment[]) : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

export async function getFallbackAppointments(): Promise<StoredAppointment[]> {
  return readAppointments();
}

async function writeAppointments(appointments: StoredAppointment[]): Promise<void> {
  await fs.mkdir(path.dirname(STORE_PATH), { recursive: true });
  await fs.writeFile(STORE_PATH, JSON.stringify(appointments, null, 2), "utf8");
}

function withLock<T>(task: () => Promise<T>): Promise<T> {
  const result = queue.then(task, task);
  queue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

export async function updateFallbackAppointment(
  id: string,
  patch: { status?: StoredAppointment["status"]; adminNotes?: string },
): Promise<StoredAppointment | null> {
  return withLock(async () => {
    const appointments = await readAppointments();
    const index = appointments.findIndex((appointment) => appointment.referenceCode === id);
    if (index < 0) return null;
    const current = appointments[index];
    if (!current) return null;
    const updated: StoredAppointment = {
      ...current,
      ...(patch.status ? { status: patch.status } : {}),
      ...(patch.adminNotes !== undefined ? { adminNotes: patch.adminNotes } : {}),
    };
    await writeAppointments(appointments.map((appointment, i) => (i === index ? updated : appointment)));
    return updated;
  });
}

export async function createAppointmentFallback(input: AppointmentFallbackInput): Promise<FallbackResult> {
  return withLock(async () => {
    const project = SEED_PROJECTS.find(
      (candidate) => `seed-${candidate.slug}` === input.projectId && candidate.isPublished,
    );
    if (!project) return { ok: false, message: "That project is not available." };

    const slotTime = SLOT_TIMES.find((candidate) => candidate === input.preferredTime);
    if (!slotTime) return { ok: false, message: "That time is no longer available." };

    const appointments = await readAppointments();
    const booked = appointments.filter(
      (appointment) =>
        appointment.preferredDate === input.preferredDate &&
        appointment.preferredTime === input.preferredTime &&
        appointment.status !== "CANCELLED",
    ).length;
    if (booked >= DEFAULT_MAX_BOOKINGS) {
      return { ok: false, message: "That time just filled up. Please choose another." };
    }

    const year = Number(input.preferredDate.slice(0, 4));
    const sequence =
      appointments.filter((appointment) => appointment.referenceCode.startsWith(`OC-${year}-`))
        .length + 1;
    const referenceCode = nextReferenceCode(year, sequence);

    await writeAppointments([
      ...appointments,
      {
        ...input,
        referenceCode,
        projectName: project.name,
        status: "PENDING",
        createdAt: new Date().toISOString(),
      },
    ]);

    return { ok: true, referenceCode, projectName: project.name };
  });
}
