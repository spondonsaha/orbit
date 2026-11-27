import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Orbit Craft — Real Estate in Dhaka",
    short_name: "Orbit Craft",
    description: "Flats, plots and property shares across ongoing projects in Dhaka.",
    start_url: "/",
    display: "standalone",
    background_color: "#F5F3EE",
    theme_color: "#082848",
    lang: "en-BD",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
