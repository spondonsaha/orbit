import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { SESSION_COOKIE, signSessionToken } from "@/lib/auth-token";
import { logError } from "@/lib/logger";
import { databaseAvailable, localFallbacksEnabled, markDatabaseDown } from "@/lib/projects";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, fingerprint } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

function fallbackAdmin(email: string, password: string) {
  const expectedEmail = process.env.ADMIN_EMAIL ?? "admin@orbitcraft.example";
  const expectedPassword = process.env.ADMIN_PASSWORD ?? "ChangeMe123!";
  if (!safeEqual(email, expectedEmail) || !safeEqual(password, expectedPassword)) return null;
  return { id: "local-fallback-admin", email: expectedEmail, role: "ADMIN" };
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const limit = checkRateLimit(`login:${fingerprint(ip)}`, { limit: 10, windowMs: 900_000 });
  if (!limit.success) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  }

  let admin: { id: string; email: string; role: string } | null = null;
  try {
    if (databaseAvailable()) {
      const dbAdmin = await prisma.adminUser.findUnique({ where: { email: parsed.data.email } });
      if (dbAdmin && (await bcrypt.compare(parsed.data.password, dbAdmin.passwordHash))) {
        admin = dbAdmin;
      }
    }
  } catch (error) {
    markDatabaseDown();
    logError("Admin database login unavailable; using local fallback", error);
  }
  if (localFallbacksEnabled()) {
    admin ??= fallbackAdmin(parsed.data.email, parsed.data.password);
  }

  try {
    if (!admin) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    const token = await signSessionToken({ sub: admin.id, email: admin.email, role: admin.role });
    const response = NextResponse.json({ ok: true, email: admin.email });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
    return response;
  } catch (error) {
    logError("Admin login failed", error);
    return NextResponse.json({ error: "Unable to sign in right now." }, { status: 503 });
  }
}
