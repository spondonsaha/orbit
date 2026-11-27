import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "orbit_admin_session";

export type AdminSession = {
  sub: string;
  email: string;
  role: string;
};

function key(): Uint8Array {
  return new TextEncoder().encode(
    process.env.AUTH_SECRET ?? "orbit-craft-local-development-secret-change-me-please",
  );
}

export async function signSessionToken(session: AdminSession): Promise<string> {
  return new SignJWT({ email: session.email, role: session.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(session.sub)
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(key());
}

export async function verifySessionToken(token?: string | null): Promise<AdminSession | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }
    return { sub: payload.sub, email: payload.email, role: payload.role };
  } catch {
    return null;
  }
}
