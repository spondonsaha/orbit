import Image from "next/image";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BLUR_DATA_URL } from "@/lib/images";

const photos = [
  { src: "/images/img2.jpg", alt: "Residential architecture photographed in Dhaka" },
  { src: "/images/img3.jpg", alt: "Contemporary living space with natural light" },
  { src: "/images/img1.jpg", alt: "Considered interior detail in a Dhaka residence" },
  { src: "/images/img4.jpg", alt: "Shared residential space with warm finishes" },
  {
    src: "/images/pexels-oleksandr-plakhota-1270583835-26183662.jpg",
    alt: "Modern building facade in Dhaka",
  },
];

export function PhotoGallery() {
  return (
    <section className="section-padding bg-white" aria-labelledby="gallery-title">
      <div className="site-container">
        <SectionHeading
          id="gallery-title"
          eyebrow="Around the projects"
          title="A closer look at the places we work."
        />
        <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {photos.map((photo) => (
            <figure
              key={photo.src}
              className="relative aspect-[3/4] overflow-hidden rounded-image bg-divider sm:aspect-[4/3] lg:aspect-[3/4] last:col-span-2 last:aspect-[4/3] last:lg:col-span-4"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover"
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
              />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
