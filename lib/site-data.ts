import type { Interest, ProjectStatus } from "@prisma/client";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://orbitcraft.example";

export const SITE = {
  name: "Orbit Craft",
  legalName: "Orbit Craft",
  locale: "en_BD",
  locales: ["en", "bn"] as const,
  defaultLocale: "en",
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "+880 1700 000000",
  phoneHref: "tel:+8801700000000",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@orbitcraft.example",
  address: process.env.NEXT_PUBLIC_CONTACT_ADDRESS ?? "Dhaka, Bangladesh",
  googleBusinessUrl: process.env.NEXT_PUBLIC_GOOGLE_BUSINESS_URL ?? "",
  ga4Id: process.env.NEXT_PUBLIC_GA4_ID ?? "",
  gtmId: process.env.NEXT_PUBLIC_GTM_ID ?? "",
};

function resolveWhatsappUrl(): string {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "+880 1700 000000";
  const number = raw.replace(/\D/g, "");
  const message = encodeURIComponent("Hello Orbit Craft, I would like to know more about your properties.");
  return `https://wa.me/${number}?text=${message}`;
}

export const CHAT_LINKS = {
  whatsapp: resolveWhatsappUrl(),
  messenger: process.env.NEXT_PUBLIC_MESSENGER_URL?.trim() || "https://m.me/orbitcraft",
};

export const SLOT_TIMES = [
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
] as const;

export const INTERESTS: { value: Interest; label: string }[] = [
  { value: "SHARES", label: "Shares" },
  { value: "FLATS", label: "Flats" },
  { value: "PLOTS", label: "Plots" },
];

export type GalleryImage = { url: string; alt: string; width: number; height: number };

export type SeedProject = {
  slug: string;
  name: string;
  tagline: string;
  developer: string;
  description: string;
  helperText: string;
  status: ProjectStatus;
  locationText: string;
  latitude: number;
  longitude: number;
  heroImageUrl: string;
  heroImageAlt: string;
  gallery: GalleryImage[];
  seoTitle: string;
  seoDescription: string;
  displayOrder: number;
  isPublished: boolean;
};

export const SEED_PROJECTS: SeedProject[] = [
  {
    slug: "rupkotha",
    name: "Rupkotha",
    tagline: "WHERE YOUR STORY FINDS ITS SPACE",
    developer: "Sako Landmark Ltd.",
    description:
      "Every new beginning starts with an idea. Discover Rupkotha and let our team guide you through the details, at your pace.",
    helperText: "Start your Rupkotha journey with our team.",
    status: "ONGOING",
    locationText: "Dhaka, Bangladesh",
    latitude: 23.8103,
    longitude: 90.4125,
    heroImageUrl: "/images/img1.jpg",
    heroImageAlt: "Residential property photograph for Rupkotha in Dhaka",
    gallery: [
      {
        url: "/images/projects/rupkotha-exterior.jpg",
        alt: "Rupkotha residential building with terracotta screens and landscaped balconies",
        width: 1200,
        height: 800,
      },
      {
        url: "/images/projects/rupkotha-courtyard.jpg",
        alt: "Shaded courtyard at Rupkotha with planted terraces",
        width: 1200,
        height: 800,
      },
      {
        url: "/images/projects/rupkotha-interior.jpg",
        alt: "Light filled living room inside a Rupkotha residence",
        width: 1200,
        height: 800,
      },
    ],
    seoTitle: "Rupkotha – Ongoing Apartment Project in Dhaka | Orbit Craft",
    seoDescription:
      "Discover Rupkotha in Dhaka: a visionary project of Sako Landmark Ltd. Explore property shares and flats, then book a personal consultation with Orbit Craft.",
    displayOrder: 1,
    isPublished: true,
  },
  {
    slug: "green-park",
    name: "Green Park",
    tagline: "A FRESH PERSPECTIVE ON EVERYDAY LIVING",
    developer: "Orbit Craft",
    description:
      "Make space for the life you imagine. Explore Green Park with a personal consultation tailored to your needs.",
    helperText: "Begin with a conversation about Green Park.",
    status: "ONGOING",
    locationText: "Dhaka, Bangladesh",
    latitude: 23.8041,
    longitude: 90.4152,
    heroImageUrl: "/images/img2.jpg",
    heroImageAlt: "Residential property photograph for Green Park in Dhaka",
    gallery: [
      {
        url: "/images/projects/green-park-residences.jpg",
        alt: "Green Park residential towers with landscaped gardens in Dhaka",
        width: 1200,
        height: 800,
      },
      {
        url: "/images/projects/green-park-garden.jpg",
        alt: "Landscaped garden walkway at Green Park",
        width: 1200,
        height: 800,
      },
      {
        url: "/images/projects/green-park-living.jpg",
        alt: "Contemporary living space at Green Park residences",
        width: 1200,
        height: 800,
      },
    ],
    seoTitle: "Green Park – Residential Flats & Plots in Dhaka | Orbit Craft",
    seoDescription:
      "Explore Green Park, a fresh perspective on everyday living in Dhaka. Speak directly with Orbit Craft about flats, plots and available opportunities.",
    displayOrder: 2,
    isPublished: true,
  },
  {
    slug: "royal-crown",
    name: "Royal Crown",
    tagline: "ENVISION YOUR NEXT CHAPTER",
    developer: "Orbit Craft",
    description:
      "Discover a new possibility with Royal Crown. Meet our team to discuss the project, your preferences and the next steps.",
    helperText: "Get a closer look at Royal Crown.",
    status: "ONGOING",
    locationText: "Dhaka, Bangladesh",
    latitude: 23.7936,
    longitude: 90.4066,
    heroImageUrl: "/images/pexels-oleksandr-plakhota-1270583835-26183662.jpg",
    heroImageAlt: "Residential property photograph for Royal Crown in Dhaka",
    gallery: [
      {
        url: "/images/img3.jpg",
        alt: "Additional residential photograph for Royal Crown",
        width: 1200,
        height: 800,
      },
      {
        url: "/images/projects/royal-crown-facade.jpg",
        alt: "Royal Crown apartment building with a sculpted stone facade in Dhaka",
        width: 1200,
        height: 800,
      },
      {
        url: "/images/projects/royal-crown-lobby.jpg",
        alt: "Double height entrance lobby at Royal Crown",
        width: 1200,
        height: 800,
      },
      {
        url: "/images/projects/royal-crown-terrace.jpg",
        alt: "Private terrace overlooking Dhaka at Royal Crown",
        width: 1200,
        height: 800,
      },
    ],
    seoTitle: "Royal Crown – Ongoing Property Project in Dhaka | Orbit Craft",
    seoDescription:
      "Envision your next chapter at Royal Crown in Dhaka. Book a focused conversation with Orbit Craft about availability, preferences and next steps.",
    displayOrder: 3,
    isPublished: true,
  },
  {
    slug: "capital-tower",
    name: "Capital Tower",
    tagline: "LOOK AHEAD. THINK BIGGER.",
    developer: "Orbit Craft",
    description:
      "Explore the possibilities at Capital Tower. Book a focused discussion about availability and the opportunity that fits your plans.",
    helperText: "Talk through your plans for Capital Tower.",
    status: "ONGOING",
    locationText: "Dhaka, Bangladesh",
    latitude: 23.8223,
    longitude: 90.3984,
    heroImageUrl: "/images/img4.jpg",
    heroImageAlt: "Residential property photograph for Capital Tower in Dhaka",
    gallery: [
      {
        url: "/images/projects/capital-tower-dhaka.jpg",
        alt: "Capital Tower mixed use high rise rising above Dhaka",
        width: 1200,
        height: 800,
      },
      {
        url: "/images/projects/capital-tower-view.jpg",
        alt: "City view from Capital Tower in Dhaka",
        width: 1200,
        height: 800,
      },
      {
        url: "/images/projects/capital-tower-lobby.jpg",
        alt: "Minimal reception area at Capital Tower",
        width: 1200,
        height: 800,
      },
    ],
    seoTitle: "Capital Tower – Property Shares & Flats in Dhaka | Orbit Craft",
    seoDescription:
      "Look ahead with Capital Tower in Dhaka. Explore property shares, flats and plots with Orbit Craft in a focused, one-to-one appointment.",
    displayOrder: 4,
    isPublished: true,
  },
];

export const HOME_SEO = {
  title: "Flats, Plots & Property Shares in Dhaka | Orbit Craft",
  description:
    "Explore flats, plots and property shares across four ongoing projects in Dhaka. Book a personal appointment with Orbit Craft and find your next chapter.",
} as const;
