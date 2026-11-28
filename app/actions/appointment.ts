"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { Prisma } from "@prisma/client";
import type { AppointmentState } from "@/lib/appointment-state";
import { createAppointmentFallback } from "@/lib/appointment-store";
import { databaseAvailable, localFallbacksEnabled, markDatabaseDown } from "@/lib/projects";
import { SITE } from "@/lib/site-data";
import { sendAppointmentEmails } from "@/lib/email";
import { logError } from "@/lib/logger";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  clientIpFromHeaders,
  fingerprint,
  hashIp,
  type RateLimitResult,
} from "@/lib/rate-limit";
import { nextReferenceCode } from "@/lib/slots";
import { appointmentFormSchema } from "@/lib/validators";

function formValue(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function rateLimit(ip: string): RateLimitResult {
  return checkRateLimit(`appointment:${fingerprint(ip)}`, { limit: 5, windowMs: 3_600_000 });
}

export async function createAppointment(
  _previousState: AppointmentState,
  formData: FormData,
): Promise<AppointmentState> {
  const requestHeaders = await headers();
  const ip = clientIpFromHeaders(requestHeaders);
  const limit = rateLimit(ip);

  if (!limit.success) {
    return {
      status: "error",
      message: "Too many requests. Please try again in about an hour.",
      retryAfterSeconds: limit.retryAfterSeconds,
    };
  }

  const parsed = appointmentFormSchema.safeParse({
    fullName: formValue(formData, "fullName"),
    phone: formValue(formData, "phone"),
    email: formValue(formData, "email"),
    projectId: formValue(formData, "projectId"),
    interest: formValue(formData, "interest"),
    preferredDate: formValue(formData, "preferredDate"),
    preferredTime: formValue(formData, "preferredTime"),
    consent: ["on", "true", "1", "yes"].includes(formValue(formData, "consent")),
    website: formValue(formData, "website"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;
  const date = new Date(`${data.preferredDate}T00:00:00.000Z`);
  const year = Number(data.preferredDate.slice(0, 4));
  const userAgent = requestHeaders.get("user-agent")?.slice(0, 500) ?? null;
  const ipHash = hashIp(ip);

  try {
    let result:
      | { ok: true; referenceCode: string; projectName: string }
      | { ok: false; message: string }
      | undefined;

    const fallbackInput = {
      projectId: data.projectId,
      fullName: data.fullName,
      phone: data.phone,
      email: data.email || null,
      interest: data.interest,
      preferredDate: data.preferredDate,
      preferredTime: data.preferredTime,
      consentGiven: true,
      ipHash,
      userAgent,
    };

    const saveFallback = async () => {
      if (!localFallbacksEnabled()) {
        return {
          ok: false as const,
          message: "We could not save your request. Please try again later.",
        };
      }
      return createAppointmentFallback(fallbackInput);
    };

    if (!databaseAvailable()) {
      result = await saveFallback();
    } else {
      for (let attempt = 0; attempt < 3 && !result; attempt += 1) {
        try {
          result = await prisma.$transaction(
            async (tx) => {
              const project = await tx.project.findFirst({
                where: { id: data.projectId, isPublished: true },
                select: { name: true },
              });
              if (!project) return { ok: false as const, message: "That project is not available." };

              const blocked = await tx.blockedDate.findUnique({ where: { date } });
              if (blocked) {
                return { ok: false as const, message: "Our team is unavailable on that date." };
              }

              const slot = await tx.timeSlot.findUnique({ where: { slotTime: data.preferredTime } });
              if (!slot || !slot.isActive) {
                return { ok: false as const, message: "That time is no longer available." };
              }

              const bookings = await tx.appointment.count({
                where: {
                  preferredDate: date,
                  preferredTime: data.preferredTime,
                  status: { not: "CANCELLED" },
                },
              });
              if (bookings >= slot.maxBookings) {
                return {
                  ok: false as const,
                  message: "That time just filled up. Please choose another.",
                };
              }

              const existing = await tx.appointment.count({
                where: { referenceCode: { startsWith: `OC-${year}-` } },
              });
              const referenceCode = nextReferenceCode(year, existing + 1 + attempt);

              await tx.appointment.create({
                data: {
                  referenceCode,
                  fullName: data.fullName,
                  phone: data.phone,
                  email: data.email || null,
                  projectId: data.projectId,
                  interest: data.interest,
                  preferredDate: date,
                  preferredTime: data.preferredTime,
                  consentGiven: true,
                  ipHash,
                  userAgent,
                },
              });

              return { ok: true as const, referenceCode, projectName: project.name };
            },
            {
              isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
              timeout: 10_000,
            },
          );
        } catch (error) {
          logError("Appointment database transaction failed", error);
          if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            continue;
          }
          markDatabaseDown();
          result = await saveFallback();
        }
      }
    }

    if (!result || !result.ok) {
      return { status: "error", message: result?.message ?? "We could not save your request." };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/appointments");

    await sendAppointmentEmails({
      referenceCode: result.referenceCode,
      fullName: data.fullName,
      phone: data.phone,
      email: data.email,
      projectName: result.projectName,
      interest: data.interest,
      preferredDate: data.preferredDate,
      preferredTime: data.preferredTime,
    });

    return {
      status: "success",
      summary: {
        name: data.fullName,
        project: result.projectName,
        interest: data.interest.charAt(0) + data.interest.slice(1).toLowerCase(),
        date: data.preferredDate,
        time: data.preferredTime,
      },
    };
  } catch (error) {
    logError("createAppointment failed", error);
    return {
      status: "error",
      message: `Something went wrong. Please try again or call ${SITE.phone}.`,
    };
  }
}
