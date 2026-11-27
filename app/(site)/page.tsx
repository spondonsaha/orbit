import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { AboutSection } from "@/components/sections/AboutSection";
import { AppointmentSection } from "@/components/sections/AppointmentSection";
import { CategoryStrip } from "@/components/sections/CategoryStrip";
import { Hero } from "@/components/sections/Hero";
import { MapSection } from "@/components/sections/MapSection";
import { PhotoGallery } from "@/components/sections/PhotoGallery";
import { ProjectRow } from "@/components/ui/ProjectRow";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPublishedProjects } from "@/lib/projects";
import { buildMetadata, organizationJsonLd } from "@/lib/seo";
import { HOME_SEO } from "@/lib/site-data";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: HOME_SEO.title,
  description: HOME_SEO.description,
  path: "/",
  image: "/opengraph-image",
});

export default async function HomePage() {
  const projects = await getPublishedProjects();

  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <Hero />
      <CategoryStrip />
      <div id="projects">
        <section className="bg-white pb-0 pt-14 lg:pt-24">
          <div className="site-container">
            <SectionHeading
              eyebrow="Discover the possibilities"
              title="Four projects. A world of possibility."
            />
          </div>
        </section>
        {projects.map((project, index) => (
          <ProjectRow
            key={project.id}
            project={project}
            index={index}
            reverse={index % 2 === 1}
            cream={index % 2 === 1}
          />
        ))}
      </div>
      <AboutSection />
      <PhotoGallery />
      <AppointmentSection />
      <MapSection />
    </>
  );
}
