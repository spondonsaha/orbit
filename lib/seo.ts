import type { Metadata } from "next";
import { SITE, SITE_URL } from "./site-data";

export type PageSeo = {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
  noindex?: boolean;
};

export function absoluteUrl(path = "/"): string {
  return new URL(path, SITE_URL).toString();
}

export function buildMetadata({
  title,
  description,
  path,
  image,
  type = "website",
  noindex = false,
}: PageSeo): Metadata {
  const canonical = absoluteUrl(path);
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical,
      languages: {
        en: canonical,
        "x-default": canonical,
      },
    },
    robots: noindex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      type,
      url: canonical,
      siteName: SITE.name,
      locale: SITE.locale,
      title,
      description,
      ...(image
        ? { images: [{ url: absoluteUrl(image), width: 1200, height: 630, alt: title }] }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(image ? { images: [absoluteUrl(image)] } : {}),
    },
  };
}

export function organizationJsonLd() {
  const sameAs = SITE.googleBusinessUrl ? [SITE.googleBusinessUrl] : [];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE.name,
        legalName: SITE.legalName,
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: absoluteUrl("/images/orbit-craft-logo.jpeg"),
          width: 512,
          height: 512,
        },
        email: SITE.email,
        telephone: SITE.phone,
        address: { "@type": "PostalAddress", addressLocality: "Dhaka", addressCountry: "BD" },
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        "@type": "RealEstateAgent",
        "@id": `${SITE_URL}/#realestateagent`,
        name: SITE.name,
        url: SITE_URL,
        areaServed: { "@type": "City", name: "Dhaka", containedInPlace: { "@type": "Country", name: "Bangladesh" } },
        telephone: SITE.phone,
        email: SITE.email,
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "sales",
            telephone: SITE.phone,
            email: SITE.email,
            areaServed: "BD",
            availableLanguage: ["en", "bn"],
          },
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE.name,
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: "en",
      },
    ],
  };
}

export function contactPageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Book an appointment with Orbit Craft",
    description: "Arrange a personal consultation about flats, plots and property shares in Dhaka.",
    url: absoluteUrl("/appointment"),
    mainEntity: { "@type": "Organization", "@id": `${SITE_URL}/#organization` },
  };
}

export function projectJsonLd(project: {
  name: string;
  description: string;
  heroImageUrl: string;
  locationText: string;
  latitude: number | null;
  longitude: number | null;
  developer: string | null;
  slug: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Residence",
    name: project.name,
    description: project.description,
    url: absoluteUrl(`/projects/${project.slug}`),
    image: [absoluteUrl(project.heroImageUrl)],
    address: {
      "@type": "PostalAddress",
      addressLocality: project.locationText.replace(", Bangladesh", "").trim() || "Dhaka",
      addressCountry: "BD",
    },
    ...(project.latitude !== null && project.longitude !== null
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: project.latitude,
            longitude: project.longitude,
          },
        }
      : {}),
    ...(project.developer
      ? {
          additionalProperty: {
            "@type": "PropertyValue",
            name: "Developer",
            value: project.developer,
          },
        }
      : {}),
  };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
