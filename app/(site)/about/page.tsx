import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { AboutSection } from "@/components/sections/AboutSection";
import { Button } from "@/components/ui/Button";
import { PhotoGallery } from "@/components/sections/PhotoGallery";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { absoluteUrl, buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "About Us – Personal Property Guidance in Dhaka | Orbit Craft",
  description:
    "Meet Orbit Craft: four ongoing projects in Dhaka and a personal, pressure-free approach to finding flats, plots and property shares.",
  path: "/about",
  image: "/opengraph-image",
});

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "About Orbit Craft",
          url: absoluteUrl("/about"),
          description: "Personal property guidance across four ongoing projects in Dhaka.",
        }}
      />
      <section className="section-padding bg-cream" aria-labelledby="about-page-title">
        <div className="site-container">
          <Eyebrow>About Orbit Craft</Eyebrow>
          <h1
            id="about-page-title"
            className="mt-6 max-w-3xl font-serif text-h1-fluid font-normal leading-[1.1] text-navy"
          >
            A more personal way to find property in Dhaka.
          </h1>
          <p className="mt-7 max-w-2xl text-fluid">
            We help you explore four ongoing developments across Dhaka and speak directly with our
            team about what matters to you.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Button href="/appointment" variant="navy" arrow="up-right">
              Book an appointment
            </Button>
            <Button href="/#projects" variant="outline" arrow="right">
              Explore our projects
            </Button>
          </div>
        </div>
      </section>
      <AboutSection expanded />
      <PhotoGallery />
    </>
  );
}
