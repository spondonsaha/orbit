"use client";

import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main-content" className="flex min-h-screen items-center bg-navy text-white">
      <div className="site-container py-20">
        <Eyebrow>Something went wrong</Eyebrow>
        <h1 className="mt-6 max-w-2xl font-serif text-h1-fluid font-normal leading-[1.1]">
          Let&apos;s try that again.
        </h1>
        <p className="mt-6 max-w-lg text-fluid text-white/80">
          We couldn&apos;t load this page just now. Try again, or return to the homepage.
        </p>
        <div className="mt-9 flex flex-wrap gap-4">
          <Button variant="gold" arrow="right" onClick={reset}>
            Try again
          </Button>
          <Button href="/" variant="outline" className="border-white text-white hover:bg-white hover:text-navy">
            Back to home
          </Button>
        </div>
      </div>
    </main>
  );
}
