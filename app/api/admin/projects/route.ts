import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { logError } from "@/lib/logger";
import { prisma } from "@/lib/prisma";
import { projectInputSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

const gallerySchema = z
  .array(
    z.object({
      url: z.string().min(1),
      alt: z.string().min(1),
      width: z.number().int().positive().optional(),
      height: z.number().int().positive().optional(),
    }),
  )
  .default([]);

function unauthorized(): NextResponse {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

function parseBody(body: unknown) {
  const raw = body as Record<string, unknown> | null;
  if (!raw) return null;
  let gallery: unknown[] = [];
  if (typeof raw.gallery === "string" && raw.gallery.trim()) {
    try {
      gallery = JSON.parse(raw.gallery) as unknown[];
    } catch {
      return null;
    }
  } else if (Array.isArray(raw.gallery)) {
    gallery = raw.gallery;
  }
  const parsedGallery = gallerySchema.safeParse(gallery);
  if (!parsedGallery.success) return null;
  const parsed = projectInputSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors } as const;
  return { data: parsed.data, gallery: parsedGallery.data } as const;
}

function revalidateProject(slug: string, previousSlug?: string): void {
  revalidateTag("projects");
  revalidatePath("/");
  revalidatePath("/projects/[slug]", "page");
  if (previousSlug && previousSlug !== slug) revalidatePath(`/projects/${previousSlug}`);
  revalidatePath(`/projects/${slug}`);
  revalidatePath("/sitemap.xml");
}

function normalize(parsed: {
  data: z.infer<typeof projectInputSchema>;
  gallery: z.infer<typeof gallerySchema>;
}) {
  const { data, gallery } = parsed;
  return {
    slug: data.slug,
    name: data.name,
    tagline: data.tagline,
    developer: data.developer || null,
    description: data.description,
    helperText: data.helperText,
    status: data.status,
    locationText: data.locationText,
    latitude: typeof data.latitude === "number" && Number.isFinite(data.latitude) ? data.latitude : null,
    longitude:
      typeof data.longitude === "number" && Number.isFinite(data.longitude) ? data.longitude : null,
    heroImageUrl: data.heroImageUrl,
    heroImageAlt: data.heroImageAlt,
    gallery,
    seoTitle: data.seoTitle || null,
    seoDescription: data.seoDescription || null,
    displayOrder: data.displayOrder,
    isPublished: data.isPublished,
  };
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!(await getAdminSession())) return unauthorized();
  const parsed = parseBody(await request.json().catch(() => null));
  if (!parsed) return NextResponse.json({ error: "Invalid project data." }, { status: 400 });
  if ("error" in parsed) {
    return NextResponse.json({ error: "Invalid project data.", fields: parsed.error }, { status: 400 });
  }
  try {
    const project = await prisma.project.create({ data: normalize(parsed) });
    revalidateProject(project.slug);
    return NextResponse.json({ ok: true, project }, { status: 201 });
  } catch (error) {
    logError("Project create failed", error);
    return NextResponse.json({ error: "Could not create project." }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest): Promise<NextResponse> {
  if (!(await getAdminSession())) return unauthorized();
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.id !== "string") {
    return NextResponse.json({ error: "Project id is required." }, { status: 400 });
  }
  const parsed = parseBody(body);
  if (!parsed) return NextResponse.json({ error: "Invalid project data." }, { status: 400 });
  if ("error" in parsed) {
    return NextResponse.json({ error: "Invalid project data.", fields: parsed.error }, { status: 400 });
  }
  try {
    const previous = await prisma.project.findUnique({
      where: { id: body.id },
      select: { slug: true },
    });
    const project = await prisma.project.update({
      where: { id: body.id },
      data: normalize(parsed),
    });
    revalidateProject(project.slug, previous?.slug);
    return NextResponse.json({ ok: true, project });
  } catch (error) {
    logError("Project update failed", error);
    return NextResponse.json({ error: "Could not update project." }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest): Promise<NextResponse> {
  if (!(await getAdminSession())) return unauthorized();
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Project id is required." }, { status: 400 });
  try {
    const previous = await prisma.project.findUnique({ where: { id }, select: { slug: true } });
    await prisma.project.delete({ where: { id } });
    if (previous) revalidateProject(previous.slug);
    return NextResponse.json({ ok: true });
  } catch (error) {
    logError("Project delete failed", error);
    return NextResponse.json({ error: "Could not delete project." }, { status: 400 });
  }
}
