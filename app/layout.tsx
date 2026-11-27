import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { SITE_URL } from "@/lib/site-data";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal"],
  display: "swap",
  variable: "--font-playfair",
  fallback: ["Georgia", "serif"],
  preload: true,
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  fallback: ["system-ui", "sans-serif"],
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Flats, Plots & Property Shares in Dhaka | Orbit Craft",
    template: "%s | Orbit Craft",
  },
  description:
    "Explore flats, plots and property shares across four ongoing projects in Dhaka. Book a personal appointment with Orbit Craft and find your next chapter.",
  applicationName: "Orbit Craft",
  authors: [{ name: "Orbit Craft" }],
  keywords: [
    "real estate Dhaka",
    "flats in Dhaka",
    "plots in Dhaka",
    "property shares Bangladesh",
    "apartments Dhaka",
    "Orbit Craft",
  ],
  formatDetection: { telephone: true, address: true, email: true },
  icons: { icon: "/icon.png", apple: "/apple-icon.png" },
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
