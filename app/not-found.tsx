import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Page Not Found | Orbit Craft",
  description: "The page you were looking for is not available. Explore Orbit Craft projects in Dhaka.",
  path: "/404",
  noindex: true,
});

export default function NotFound() {
  return (
    <main id="main-content" className="flex min-h-screen items-center bg-navy text-white">
      <div className="site-container py-20">
        <Eyebrow>404 / Page not found</Eyebrow>
        <h1 className="mt-6 max-w-2xl font-serif text-h1-fluid font-normal leading-[1.1]">
          This page has moved on.
        </h1>
        <p className="mt-6 max-w-lg text-fluid text-white/80">
          The page you were looking for isn&apos;t here. Explore our ongoing projects in Dhaka or
          arrange a personal conversation with our team.
        </p>
        <div className="mt-9 flex flex-wrap gap-4">
          <Button href="/" variant="gold" arrow="right">
            Back to home
          </Button>
          <Link
            href="/appointment"
            className="inline-flex min-h-12 items-center text-sm font-medium text-white underline underline-offset-4"
          >
            Book an appointment
          </Link>
        </div>
      </div>
    </main>
  );
}
