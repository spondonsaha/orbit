import Image from "next/image";
import { clsx } from "clsx";
import { Badge } from "./Badge";
import { Button, TextLink } from "./Button";
import { Eyebrow } from "./Eyebrow";
import { Reveal } from "./Reveal";
import { BLUR_DATA_URL } from "@/lib/images";
import type { PublicProject } from "@/lib/projects";

export function ProjectRow({
  project,
  index,
  reverse = false,
  cream = false,
}: {
  project: PublicProject;
  index: number;
  reverse?: boolean;
  cream?: boolean;
}) {
  const number = String(index + 1).padStart(2, "0");
  return (
    <section className={clsx("section-padding", cream ? "bg-cream" : "bg-white")}>
      <div className="site-container grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal className={clsx("order-2", reverse ? "lg:order-2" : "lg:order-1")}>
          <Eyebrow>
            {number} / {project.tagline}
          </Eyebrow>
          <h3 className="mt-5 font-serif text-h3-fluid font-normal leading-[1.15] text-navy">
            {project.name}
          </h3>
          {project.slug === "rupkotha" && project.developer && (
            <p className="mt-3 text-sm font-medium uppercase tracking-[0.05em] text-gold">
              A visionary project of {project.developer}
            </p>
          )}
          <p className="mt-6 max-w-xl text-fluid">{project.description}</p>
          <div className="my-7 hairline" />
          <p className="text-sm text-body-gray">{project.helperText}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
            <Button href={`/appointment?project=${project.slug}`} variant="navy" arrow="up-right">
              Book an appointment
            </Button>
            <TextLink href={`/projects/${project.slug}`} arrow="right">
              View project
            </TextLink>
          </div>
        </Reveal>

        <Reveal delay={0.08} className={clsx("order-1", reverse ? "lg:order-1" : "lg:order-2")}>
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-image bg-divider sm:aspect-[4/3] lg:aspect-[5/4]">
            <Image
              src={project.heroImageUrl}
              alt={project.heroImageAlt}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 640px"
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
      </div>
    </section>
  );
}
