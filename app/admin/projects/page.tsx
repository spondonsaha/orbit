import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProjectEditor } from "@/components/admin/ProjectEditor";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  await requireAdmin();
  let projects: Awaited<ReturnType<typeof prisma.project.findMany>> = [];
  try {
    projects = await prisma.project.findMany({ orderBy: { displayOrder: "asc" } });
  } catch {
    // Empty state when the database is unavailable.
  }

  return (
    <div>
      <h1 className="font-serif text-3xl text-navy">Projects</h1>
      <p className="mt-2 text-sm text-body-gray">
        Editing a project refreshes its SEO pages and the sitemap immediately.
      </p>
      <div className="mt-8">
        <ProjectEditor
          projects={projects.map((project) => ({
            id: project.id,
            slug: project.slug,
            name: project.name,
            tagline: project.tagline,
            developer: project.developer ?? "",
            description: project.description,
            helperText: project.helperText,
            status: project.status,
            locationText: project.locationText,
            latitude: project.latitude?.toString() ?? "",
            longitude: project.longitude?.toString() ?? "",
            heroImageUrl: project.heroImageUrl,
            heroImageAlt: project.heroImageAlt,
            gallery: JSON.stringify(project.gallery),
            seoTitle: project.seoTitle ?? "",
            seoDescription: project.seoDescription ?? "",
            displayOrder: project.displayOrder,
            isPublished: project.isPublished,
          }))}
        />
      </div>
    </div>
  );
}
