import Image from "next/image";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { BLUR_DATA_URL } from "@/lib/images";
import { getPublishedProjects } from "@/lib/projects";
import { MapLoader } from "./MapLoader";

export async function MapSection() {
  if (process.env.NEXT_PUBLIC_ENABLE_MAP !== "true") return null;
  const projects = await getPublishedProjects();
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  return (
    <section className="section-padding bg-white" aria-labelledby="map-title">
      <div className="site-container">
        <Eyebrow>Find us in Dhaka</Eyebrow>
        <h2 id="map-title" className="mt-5 font-serif text-h2-fluid font-normal text-navy">
          Explore our projects across the city.
        </h2>
        <div className="relative mt-10 aspect-[16/10] w-full overflow-hidden rounded-image border border-divider bg-cream">
          {apiKey ? (
            <MapLoader
              projects={projects.map((project) => ({
                name: project.name,
                slug: project.slug,
                latitude: project.latitude,
                longitude: project.longitude,
                tagline: project.tagline,
              }))}
            />
          ) : (
            <Image
              src="/images/dhaka-map-fallback.jpg"
              alt="Static map showing project areas across Dhaka"
              fill
              sizes="(max-width: 1024px) 100vw, 1280px"
              className="grayscale object-cover"
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
            />
          )}
        </div>
      </div>
    </section>
  );
}
