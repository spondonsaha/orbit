import "dotenv/config";
import { PrismaClient, AdminRole, Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { SEED_PROJECTS, SLOT_TIMES } from "../lib/site-data";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  for (const project of SEED_PROJECTS) {
    await prisma.project.upsert({
      where: { slug: project.slug },
      update: {
        name: project.name,
        tagline: project.tagline,
        developer: project.developer,
        description: project.description,
        helperText: project.helperText,
        status: "ONGOING",
        locationText: project.locationText,
        latitude: project.latitude,
        longitude: project.longitude,
        heroImageUrl: project.heroImageUrl,
        heroImageAlt: project.heroImageAlt,
        gallery: project.gallery as unknown as Prisma.InputJsonValue,
        seoTitle: project.seoTitle,
        seoDescription: project.seoDescription,
        displayOrder: project.displayOrder,
        isPublished: project.isPublished,
      },
      create: {
        slug: project.slug,
        name: project.name,
        tagline: project.tagline,
        developer: project.developer,
        description: project.description,
        helperText: project.helperText,
        status: "ONGOING",
        locationText: project.locationText,
        latitude: project.latitude,
        longitude: project.longitude,
        heroImageUrl: project.heroImageUrl,
        heroImageAlt: project.heroImageAlt,
        gallery: project.gallery as unknown as Prisma.InputJsonValue,
        seoTitle: project.seoTitle,
        seoDescription: project.seoDescription,
        displayOrder: project.displayOrder,
        isPublished: project.isPublished,
      },
    });
  }

  for (const slotTime of SLOT_TIMES) {
    await prisma.timeSlot.upsert({
      where: { slotTime },
      update: { isActive: true, maxBookings: 3 },
      create: { slotTime, isActive: true, maxBookings: 3 },
    });
  }

  const email = process.env.ADMIN_EMAIL ?? "admin@orbitcraft.example";
  const password = process.env.ADMIN_PASSWORD ?? "ChangeMe123!";
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    console.warn("[seed] ADMIN_EMAIL / ADMIN_PASSWORD not set — using development defaults.");
  }
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.adminUser.upsert({
    where: { email },
    update:
      process.env.SEED_RESET_ADMIN === "true"
        ? { passwordHash, role: AdminRole.SUPER_ADMIN }
        : { role: AdminRole.SUPER_ADMIN },
    create: { email, passwordHash, role: AdminRole.SUPER_ADMIN },
  });

  console.log(
    `[seed] Seeded ${SEED_PROJECTS.length} projects, ${SLOT_TIMES.length} slots and admin ${email}.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
