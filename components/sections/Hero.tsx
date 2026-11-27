import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { BLUR_DATA_URL } from "@/lib/images";
import { VideoController } from "./VideoController";

export function Hero() {
  return (
    <section className="grid min-h-[650px] lg:grid-cols-2" aria-labelledby="hero-title">
      <div className="order-2 flex flex-col justify-center bg-navy px-5 py-14 text-white sm:px-8 lg:order-1 lg:px-16 lg:py-24 xl:px-20">
        <Reveal>
          <Eyebrow>Orbit Craft / Real Estate</Eyebrow>
          <h1
            id="hero-title"
            className="mt-7 max-w-[15ch] font-serif text-h1-fluid font-normal leading-[1.1] tracking-[-0.015em] text-white"
          >
            Your next chapter. A place to call your own.
          </h1>
          <p className="mt-7 max-w-lg text-fluid text-white/80">
            Explore shares, flats and plots across our ongoing projects. Let&apos;s find the right
            opportunity, together.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Button href="/appointment" variant="gold" arrow="up-right">
              Book an appointment
            </Button>
            <a
              href="#projects"
              className="group inline-flex min-h-11 items-center gap-2 text-sm font-medium text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white"
            >
              Explore our projects
              <span aria-hidden="true" className="transition-transform group-hover:translate-y-0.5">
                ↓
              </span>
            </a>
          </div>
        </Reveal>

        <div className="mt-14 border-t border-white/20 pt-8 lg:mt-20">
          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="font-serif text-5xl leading-none text-white sm:text-6xl">04</p>
              <p className="mt-3 text-xs uppercase tracking-[0.06em] text-white/70">
                Ongoing projects
              </p>
            </div>
            <div>
              <p className="font-serif text-5xl leading-none text-white sm:text-6xl">01</p>
              <p className="mt-3 text-xs uppercase tracking-[0.06em] text-white/70">
                Personal conversation
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative order-1 aspect-[4/5] w-full overflow-hidden bg-navy sm:aspect-[4/3] lg:order-2 lg:aspect-auto lg:min-h-[650px]">
        <Image
          src="/images/hero-poster.avif"
          alt="Architectural view of a considered residential project in Dhaka"
          fill
          priority
          fetchPriority="high"
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
          placeholder="blur"
          blurDataURL={BLUR_DATA_URL}
        />
        <VideoController />
        <div className="absolute bottom-5 left-5 right-5 max-w-sm rounded-card bg-white p-5 shadow-xl sm:bottom-8 sm:left-8">
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-body-gray">
            Spaces for your next chapter
          </p>
          <p className="mt-2 font-serif text-xl leading-tight text-navy sm:text-2xl">
            Thoughtfully considered. Personally explored.
          </p>
        </div>
      </div>
    </section>
  );
}
