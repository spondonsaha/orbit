import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth-token";

export async function POST(): Promise<NextResponse> {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return response;
}
