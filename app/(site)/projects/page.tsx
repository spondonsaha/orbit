import type { Metadata } from "next";
import { AppointmentSection } from "@/components/sections/AppointmentSection";
import { ProjectRow } from "@/components/ui/ProjectRow";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPublishedProjects } from "@/lib/projects";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "Our Projects in Dhaka | Orbit Craft",
  description:
    "Explore every current Orbit Craft project in Dhaka, from apartments to plots and property shares. Book a personal appointment to learn more.",
  path: "/projects",
});

export default async function ProjectsPage() {
  const projects = await getPublishedProjects();

  return (
    <>
      <section className="section-padding bg-white pb-0">
        <div className="site-container">
          <SectionHeading
            eyebrow="Our portfolio"
            title="Four addressable opportunities."
            level={1}
          />
          <p className="mt-8 max-w-2xl text-fluid text-body-gray">
            Every Orbit Craft project is chosen for location, liveability and long-term value.
            Explore the full collection below.
          </p>
        </div>
      </section>
      {projects.map((project, index) => (
        <ProjectRow
          key={project.slug}
          project={project}
          index={index}
          reverse={index % 2 === 1}
          cream={index % 2 === 1}
        />
      ))}
      <AppointmentSection />
    </>
  );
}
