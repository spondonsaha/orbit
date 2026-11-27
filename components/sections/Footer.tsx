import Link from "next/link";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ArrowUpRight } from "@/components/ui/icons";
import { SITE } from "@/lib/site-data";

const footerProjects = [
  { label: "Rupkotha", href: "/projects/rupkotha" },
  { label: "Green Park", href: "/projects/green-park" },
  { label: "Royal Crown", href: "/projects/royal-crown" },
  { label: "Capital Tower", href: "/projects/capital-tower" },
];

export function Footer() {
  return (
    <footer className="bg-navy text-white">
      <div className="site-container py-14 lg:py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr] lg:gap-16">
          <div>
            <Link href="/" className="font-serif text-3xl tracking-[0.04em] text-white">
              ORBIT CRAFT
            </Link>
            <p className="mt-4 max-w-xs font-serif text-xl text-white/85">
              Your next chapter starts here.
            </p>
            <address className="mt-6 not-italic text-sm leading-relaxed text-white/65">
              {SITE.address}
              <br />
              <a href={SITE.phoneHref} className="hover:text-white">
                {SITE.phone}
              </a>
              <br />
              <a href={`mailto:${SITE.email}`} className="hover:text-white">
                {SITE.email}
              </a>
            </address>
          </div>

          <div>
            <Eyebrow>Explore our projects</Eyebrow>
            <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3">
              {footerProjects.map((project) => (
                <li key={project.href}>
                  <Link
                    href={project.href}
                    prefetch
                    className="inline-flex min-h-11 items-center text-sm text-white/80 transition-colors hover:text-white"
                  >
                    {project.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <Eyebrow>Let&apos;s connect</Eyebrow>
            <ul className="mt-5 space-y-2">
              <li>
                <Link
                  href="/appointment"
                  prefetch
                  className="inline-flex min-h-11 items-center gap-2 text-sm text-white/80 transition-colors hover:text-white"
                >
                  Book an appointment <ArrowUpRight className="h-4 w-4" />
                </Link>
              </li>
              <li>
                <Link
                  href="/projects"
                  prefetch
                  className="inline-flex min-h-11 items-center text-sm text-white/80 transition-colors hover:text-white"
                >
                  All projects
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  prefetch
                  className="inline-flex min-h-11 items-center text-sm text-white/80 transition-colors hover:text-white"
                >
                  About us
                </Link>
              </li>
              {SITE.googleBusinessUrl && (
                <li>
                  <a
                    href={SITE.googleBusinessUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 text-sm text-white/80 transition-colors hover:text-white"
                  >
                    Google Business Profile <ArrowUpRight className="h-4 w-4" />
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-14 border-t border-white/20 pt-7 lg:mt-20">
          <div className="flex flex-col gap-3 text-xs text-white/60 md:flex-row md:items-center md:justify-between">
            <p>© 2026 Orbit Craft. All rights reserved.</p>
            <p>Project imagery is conceptual and for illustration only.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
