import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { logError } from "@/lib/logger";
import { prisma } from "@/lib/prisma";
import { blockedDateInputSchema, timeSlotInputSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

function unauthorized(): NextResponse {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function GET(): Promise<NextResponse> {
  if (!(await getAdminSession())) return unauthorized();
  const [slots, blockedDates] = await Promise.all([
    prisma.timeSlot.findMany({ orderBy: { slotTime: "asc" } }),
    prisma.blockedDate.findMany({ orderBy: { date: "desc" } }),
  ]);
  return NextResponse.json({ slots, blockedDates });
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!(await getAdminSession())) return unauthorized();
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const kind = body?.kind;
  try {
    if (kind === "blocked-date") {
      const parsed = blockedDateInputSchema.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: "Invalid date." }, { status: 400 });
      const row = await prisma.blockedDate.create({
        data: {
          date: new Date(`${parsed.data.date}T00:00:00.000Z`),
          reason: parsed.data.reason || null,
        },
      });
      return NextResponse.json({ ok: true, row }, { status: 201 });
    }
    const parsed = timeSlotInputSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid slot." }, { status: 400 });
    const row = await prisma.timeSlot.create({ data: parsed.data });
    return NextResponse.json({ ok: true, row }, { status: 201 });
  } catch (error) {
    logError("Schedule create failed", error);
    return NextResponse.json({ error: "Could not save entry." }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest): Promise<NextResponse> {
  if (!(await getAdminSession())) return unauthorized();
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.id !== "string") {
    return NextResponse.json({ error: "id is required." }, { status: 400 });
  }
  try {
    if (body.kind === "blocked-date") {
      const row = await prisma.blockedDate.delete({ where: { id: body.id } });
      return NextResponse.json({ ok: true, row });
    }
    const parsed = timeSlotInputSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid slot." }, { status: 400 });
    const row = await prisma.timeSlot.update({
      where: { id: body.id },
      data: parsed.data,
    });
    return NextResponse.json({ ok: true, row });
  } catch (error) {
    logError("Schedule update failed", error);
    return NextResponse.json({ error: "Could not update entry." }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest): Promise<NextResponse> {
  if (!(await getAdminSession())) return unauthorized();
  const id = request.nextUrl.searchParams.get("id");
  const kind = request.nextUrl.searchParams.get("kind") ?? "slot";
  if (!id) return NextResponse.json({ error: "id is required." }, { status: 400 });
  try {
    if (kind === "blocked-date") {
      await prisma.blockedDate.delete({ where: { id } });
    } else {
      await prisma.timeSlot.delete({ where: { id } });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    logError("Schedule delete failed", error);
    return NextResponse.json({ error: "Could not delete entry." }, { status: 400 });
  }
}
