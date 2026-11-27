import { NextResponse, type NextRequest } from "next/server";
import {
  getFallbackAppointments,
  updateFallbackAppointment,
  type StoredAppointment,
} from "@/lib/appointment-store";
import { getAdminSession } from "@/lib/auth";
import { appointmentsToCsv, appointmentWhere, type AdminAppointmentRow } from "@/lib/csv";
import { logError } from "@/lib/logger";
import { databaseAvailable, localFallbacksEnabled, markDatabaseDown } from "@/lib/projects";
import { prisma } from "@/lib/prisma";
import { SEED_PROJECTS } from "@/lib/site-data";
import { adminAppointmentQuerySchema, appointmentStatusSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

function unauthorized(): NextResponse {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

function toAdminRow(appointment: StoredAppointment): AdminAppointmentRow {
  const seed = SEED_PROJECTS.find((project) => `seed-${project.slug}` === appointment.projectId);
  return {
    id: appointment.referenceCode,
    referenceCode: appointment.referenceCode,
    fullName: appointment.fullName,
    phone: appointment.phone,
    email: appointment.email,
    projectId: appointment.projectId,
    project: { name: appointment.projectName, slug: seed?.slug ?? "unknown" },
    interest: appointment.interest,
    preferredDate: new Date(appointment.preferredDate),
    preferredTime: appointment.preferredTime,
    status: appointment.status,
    adminNotes: appointment.adminNotes ?? null,
    consentGiven: appointment.consentGiven,
    ipHash: appointment.ipHash,
    userAgent: appointment.userAgent,
    createdAt: new Date(appointment.createdAt),
    updatedAt: new Date(appointment.createdAt),
  };
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  if (!(await getAdminSession())) return unauthorized();
  const params = request.nextUrl.searchParams;
  const parsed = adminAppointmentQuerySchema.safeParse({
    status: params.get("status") ?? undefined,
    projectId: params.get("projectId") ?? undefined,
    from: params.get("from") ?? undefined,
    to: params.get("to") ?? undefined,
    search: params.get("search") ?? undefined,
    page: params.get("page") ?? 1,
    pageSize: params.get("pageSize") ?? 20,
    format: params.get("format") ?? "json",
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid filters." }, { status: 400 });
  }

  const query = parsed.data;
  const where = appointmentWhere(query);

  const fallbackResponse = async (): Promise<NextResponse> => {
    if (!localFallbacksEnabled()) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }
    const appointments = await getFallbackAppointments();
    const filtered = appointments.filter((appointment) => {
      if (query.status && appointment.status !== query.status) return false;
      if (query.projectId && appointment.projectId !== query.projectId) return false;
      if (query.from && appointment.preferredDate < query.from) return false;
      if (query.to && appointment.preferredDate > query.to) return false;
      if (query.search) {
        const haystack = [
          appointment.referenceCode,
          appointment.fullName,
          appointment.phone,
          appointment.email ?? "",
        ].join(" ").toLowerCase();
        if (!haystack.includes(query.search.toLowerCase())) return false;
      }
      return true;
    });
    filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const rows = filtered.map(toAdminRow);
    if (query.format === "csv") {
      return new NextResponse(appointmentsToCsv(rows), {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="orbit-craft-appointments.csv"',
          "Cache-Control": "no-store",
        },
      });
    }
    const pageRows = rows.slice((query.page - 1) * query.pageSize, query.page * query.pageSize);
    return NextResponse.json({
      rows: pageRows,
      total: rows.length,
      page: query.page,
      pageSize: query.pageSize,
      pageCount: Math.max(1, Math.ceil(rows.length / query.pageSize)),
    });
  };

  if (!databaseAvailable()) return fallbackResponse();

  try {
    const rows = await prisma.appointment.findMany({
      where,
      include: { project: { select: { name: true, slug: true } } },
      orderBy: { createdAt: "desc" },
      take: query.format === "csv" ? undefined : query.pageSize,
      skip: query.format === "csv" ? undefined : (query.page - 1) * query.pageSize,
    });

    if (query.format === "csv") {
      return new NextResponse(appointmentsToCsv(rows), {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="orbit-craft-appointments.csv"',
          "Cache-Control": "no-store",
        },
      });
    }

    const total = await prisma.appointment.count({ where });
    return NextResponse.json({
      rows,
      total,
      page: query.page,
      pageSize: query.pageSize,
      pageCount: Math.max(1, Math.ceil(total / query.pageSize)),
    });
  } catch (error) {
    logError("Admin appointment list failed; using local fallback", error);
    markDatabaseDown();
    return fallbackResponse();
  }
}

export async function PATCH(request: NextRequest): Promise<NextResponse> {
  if (!(await getAdminSession())) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid body." }, { status: 400 });
  }
  const input = body as Record<string, unknown>;
  const status = appointmentStatusSchema.safeParse(input.status);
  if (typeof input.id !== "string" || !status.success) {
    return NextResponse.json({ error: "id and a valid status are required." }, { status: 400 });
  }
  const notes = typeof input.adminNotes === "string" ? input.adminNotes.slice(0, 4000) : undefined;
  const applyFallback = async (): Promise<NextResponse> => {
    if (!localFallbacksEnabled()) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }
    const updated = await updateFallbackAppointment(input.id as string, {
      status: status.data,
      ...(notes !== undefined ? { adminNotes: notes } : {}),
    });
    if (!updated) {
      return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, appointment: toAdminRow(updated) });
  };

  if (!databaseAvailable()) return applyFallback();

  try {
    const updated = await prisma.appointment.update({
      where: { id: input.id },
      data: { status: status.data, ...(notes !== undefined ? { adminNotes: notes } : {}) },
    });
    return NextResponse.json({ ok: true, appointment: updated });
  } catch (error) {
    logError("Admin appointment update failed; using local fallback", error);
    markDatabaseDown();
    return applyFallback();
  }
}
