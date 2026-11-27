import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { AppointmentSection } from "@/components/sections/AppointmentSection";
import { Button, TextLink } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { BLUR_DATA_URL } from "@/lib/images";
import { getProjectBySlug, getProjectSlugs, getPublishedProjects } from "@/lib/projects";
import { absoluteUrl, breadcrumbJsonLd, buildMetadata, projectJsonLd } from "@/lib/seo";

export const revalidate = 3600;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const slugs = await getProjectSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) {
    return buildMetadata({
      title: "Project not found | Orbit Craft",
      description: "The project you are looking for is not available.",
      path: `/projects/${slug}`,
      noindex: true,
    });
  }
  return buildMetadata({
    title: project.seoTitle ?? `${project.name} – Ongoing Project in Dhaka | Orbit Craft`,
    description:
      project.seoDescription ??
      `Explore ${project.name} in Dhaka with Orbit Craft. Book a personal appointment to discuss availability and next steps.`,
    path: `/projects/${slug}`,
  });
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const others = (await getPublishedProjects()).filter((item) => item.slug !== project.slug);

  return (
    <>
      <JsonLd
        data={[
          projectJsonLd(project),
          breadcrumbJsonLd([
            { name: "Home", url: absoluteUrl("/") },
            { name: "Projects", url: absoluteUrl("/#projects") },
            { name: project.name, url: absoluteUrl(`/projects/${project.slug}`) },
          ]),
        ]}
      />

      <nav aria-label="Breadcrumb" className="border-b border-divider bg-white">
        <ol className="site-container flex min-h-12 flex-wrap items-center gap-2 py-3 text-xs text-body-gray">
          <li>
            <Link href="/" className="hover:text-navy">
              Home
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li>
            <Link href="/#projects" className="hover:text-navy">
              Projects
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li className="font-medium text-navy" aria-current="page">
            {project.name}
          </li>
        </ol>
      </nav>

      <section className="bg-white pb-14 pt-10 lg:pb-20 lg:pt-16" aria-labelledby="project-title">
        <div className="site-container grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-16">
          <Reveal>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-image bg-divider">
              <Image
                src={project.heroImageUrl}
                alt={project.heroImageAlt}
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
              />
              <div className="absolute left-4 top-4">
                <Badge variant="light">Ongoing project</Badge>
              </div>
              <div className="absolute bottom-4 right-4">
                <Badge variant="navy">Concept visualisation</Badge>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <Eyebrow>{project.tagline}</Eyebrow>
            <h1
              id="project-title"
              className="mt-5 font-serif text-h1-fluid font-normal leading-[1.1] text-navy"
            >
              {project.name}
            </h1>
            <p className="mt-6 max-w-xl text-fluid">{project.description}</p>
            <dl className="mt-8 grid gap-5 border-t border-divider pt-7 sm:grid-cols-3">
              <div>
                <dt className="text-[11px] uppercase tracking-[0.06em] text-body-gray">Status</dt>
                <dd className="mt-1 text-sm font-medium capitalize text-navy">
                  {project.status.toLowerCase()}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.06em] text-body-gray">Location</dt>
                <dd className="mt-1 text-sm font-medium text-navy">{project.locationText}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.06em] text-body-gray">Developer</dt>
                <dd className="mt-1 text-sm font-medium text-navy">
                  {project.developer ?? "Orbit Craft"}
                </dd>
              </div>
            </dl>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Button href={`/appointment?project=${project.slug}`} variant="navy" arrow="up-right">
                Book an appointment
              </Button>
              <TextLink href="/#projects" arrow="right">
                All projects
              </TextLink>
            </div>
          </Reveal>
        </div>
      </section>

      {project.gallery.length > 0 && (
        <section className="section-padding bg-cream" aria-labelledby="gallery-title">
          <div className="site-container">
            <Eyebrow>Inside the project</Eyebrow>
            <h2
              id="gallery-title"
              className="mt-4 font-serif text-h2-fluid font-normal text-navy"
            >
              A closer look.
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {project.gallery.map((image, index) => (
                <Reveal key={image.url} delay={index * 0.06}>
                  <figure className="relative aspect-[3/2] w-full overflow-hidden rounded-image bg-white">
                    <Image
                      src={image.url}
                      alt={image.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 640px"
                      className="object-cover"
                      placeholder="blur"
                      blurDataURL={BLUR_DATA_URL}
                    />
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section-padding bg-white" aria-labelledby="other-projects-title">
        <div className="site-container">
          <Eyebrow>Keep exploring</Eyebrow>
          <h2
            id="other-projects-title"
            className="mt-4 font-serif text-h2-fluid font-normal text-navy"
          >
            Other projects to consider.
          </h2>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((other) => (
              <li key={other.slug}>
                <Link
                  href={`/projects/${other.slug}`}
                  prefetch
                  className="group block h-full rounded-card border border-divider p-6 transition-colors hover:border-navy"
                >
                  <span className="font-serif text-2xl text-navy">{other.name}</span>
                  <span className="mt-3 block text-sm text-body-gray">{other.tagline}</span>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-navy">
                    View project
                    <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
                      →
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <AppointmentSection defaultProject={project.slug} />
    </>
  );
}
