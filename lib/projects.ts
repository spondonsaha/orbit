import { unstable_cache } from "next/cache";
import { prisma } from "./prisma";
import { logger } from "./logger";
import { SEED_PROJECTS, SLOT_TIMES, type GalleryImage, type SeedProject } from "./site-data";
import { buildAvailability, type AvailabilityResult, type SlotDefinition } from "./slots";

export type PublicProject = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  developer: string | null;
  description: string;
  helperText: string;
  status: "ONGOING" | "UPCOMING" | "COMPLETED";
  locationText: string;
  latitude: number | null;
  longitude: number | null;
  heroImageUrl: string;
  heroImageAlt: string;
  gallery: GalleryImage[];
  seoTitle: string | null;
  seoDescription: string | null;
  displayOrder: number;
  isPublished: boolean;
  updatedAt: string;
};

type ProjectRow = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  developer: string | null;
  description: string;
  helperText: string;
  status: PublicProject["status"];
  locationText: string;
  latitude: { toNumber(): number } | null;
  longitude: { toNumber(): number } | null;
  heroImageUrl: string;
  heroImageAlt: string;
  gallery: unknown;
  seoTitle: string | null;
  seoDescription: string | null;
  displayOrder: number;
  isPublished: boolean;
  updatedAt: Date;
};

function parseGallery(value: unknown): GalleryImage[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item): GalleryImage[] => {
    if (!item || typeof item !== "object") return [];
    const candidate = item as Record<string, unknown>;
    if (typeof candidate.url !== "string" || typeof candidate.alt !== "string") return [];
    return [
      {
        url: candidate.url,
        alt: candidate.alt,
        width: typeof candidate.width === "number" ? candidate.width : 1200,
        height: typeof candidate.height === "number" ? candidate.height : 800,
      },
    ];
  });
}

function fromRow(row: ProjectRow): PublicProject {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    developer: row.developer,
    description: row.description,
    helperText: row.helperText,
    status: row.status,
    locationText: row.locationText,
    latitude: row.latitude ? row.latitude.toNumber() : null,
    longitude: row.longitude ? row.longitude.toNumber() : null,
    heroImageUrl: row.heroImageUrl,
    heroImageAlt: row.heroImageAlt,
    gallery: parseGallery(row.gallery),
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    displayOrder: row.displayOrder,
    isPublished: row.isPublished,
    updatedAt: row.updatedAt.toISOString(),
  };
}

function fromSeed(seed: SeedProject): PublicProject {
  return {
    id: `seed-${seed.slug}`,
    slug: seed.slug,
    name: seed.name,
    tagline: seed.tagline,
    developer: seed.developer,
    description: seed.description,
    helperText: seed.helperText,
    status: seed.status,
    locationText: seed.locationText,
    latitude: seed.latitude,
    longitude: seed.longitude,
    heroImageUrl: seed.heroImageUrl,
    heroImageAlt: seed.heroImageAlt,
    gallery: seed.gallery,
    seoTitle: seed.seoTitle,
    seoDescription: seed.seoDescription,
    displayOrder: seed.displayOrder,
    isPublished: seed.isPublished,
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
}

let dbDownUntil = 0;

export function localFallbacksEnabled(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.ENABLE_LOCAL_FALLBACKS === "true";
}

export function databaseAvailable(): boolean {
  return Date.now() >= dbDownUntil;
}

export function markDatabaseDown(): void {
  dbDownUntil = Date.now() + 60_000;
}

const cachedProjects = unstable_cache(
  async (): Promise<PublicProject[]> => {
    const rows = await prisma.project.findMany({
      where: { isPublished: true },
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    });
    return rows.map((row) => fromRow(row as ProjectRow));
  },
  ["published-projects"],
  { tags: ["projects"], revalidate: 3600 },
);

export async function getPublishedProjects(): Promise<PublicProject[]> {
  if (databaseAvailable()) {
    try {
      const projects = await cachedProjects();
      if (projects.length > 0) return projects;
      logger.warn("No published projects in database; serving bundled project data.");
    } catch (error) {
      markDatabaseDown();
      logger.warn({ err: error }, "Database unavailable; serving bundled project data.");
    }
  }
  return SEED_PROJECTS.map(fromSeed);
}

export async function getProjectBySlug(slug: string): Promise<PublicProject | null> {
  const projects = await getPublishedProjects();
  return projects.find((project) => project.slug === slug) ?? null;
}

export async function getProjectSlugs(): Promise<string[]> {
  return (await getPublishedProjects()).map((project) => project.slug);
}

export async function getAvailability(date: string): Promise<AvailabilityResult> {
  let slots: SlotDefinition[] = SLOT_TIMES.map((slotTime) => ({
    slotTime,
    isActive: true,
    maxBookings: 3,
  }));
  let blocked: { date: string; reason: string | null }[] = [];
  let counts: { preferredTime: string; count: number }[] = [];

  if (databaseAvailable()) {
    try {
      const [dbSlots, dbBlocked, dbCounts] = await Promise.all([
        prisma.timeSlot.findMany({ orderBy: { slotTime: "asc" } }),
        prisma.blockedDate.findMany({ where: { date: new Date(`${date}T00:00:00.000Z`) } }),
        prisma.appointment.groupBy({
          by: ["preferredTime"],
          where: {
            preferredDate: new Date(`${date}T00:00:00.000Z`),
            status: { not: "CANCELLED" },
          },
          _count: { _all: true },
        }),
      ]);
      if (dbSlots.length) slots = dbSlots;
      blocked = dbBlocked.map((entry) => ({
        date: entry.date.toISOString().slice(0, 10),
        reason: entry.reason,
      }));
      counts = dbCounts.map((entry) => ({
        preferredTime: entry.preferredTime,
        count: entry._count._all,
      }));
    } catch (error) {
      markDatabaseDown();
      logger.warn({ err: error }, "Availability lookup fell back to defaults.");
    }
  }

  return buildAvailability(date, slots, blocked, counts);
}
