import { NextResponse, type NextRequest } from "next/server";
import { getAvailability } from "@/lib/projects";
import { availabilityQuerySchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const date = request.nextUrl.searchParams.get("date") ?? "";
  const parsed = availabilityQuerySchema.safeParse({ date });
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide a date in YYYY-MM-DD format." },
      { status: 400 },
    );
  }
  const availability = await getAvailability(parsed.data.date);
  return NextResponse.json(availability, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
  });
}
