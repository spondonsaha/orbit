import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { MobileMenu } from "./MobileMenu";
import { NavLinks, type NavLink } from "./NavLinks";
import { ScrollShrink } from "./ScrollShrink";

export const NAV_LINKS: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Rupkotha", href: "/projects/rupkotha" },
  { label: "Green Park", href: "/projects/green-park" },
  { label: "Royal Crown", href: "/projects/royal-crown" },
  { label: "Capital Tower", href: "/projects/capital-tower" },
  { label: "About us", href: "/about" },
];

export function Navbar() {
  return (
    <header
      data-site-header
      className="site-header sticky top-0 z-50 border-b border-divider bg-white"
    >
      <div className="site-container site-header-inner relative flex h-[72px] items-center justify-between gap-6 lg:h-[112px]">
        <Link
          href="/"
          aria-label="Orbit Craft home"
          className="absolute left-1/2 block -translate-x-1/2 whitespace-nowrap font-serif text-base tracking-[0.1em] text-navy sm:hidden"
        >
          Orbit Craft
        </Link>
        <Link
          href="/"
          aria-label="Orbit Craft home"
          className="site-logo relative block h-9 w-[88px] shrink-0 sm:h-10 sm:w-[124px] lg:h-12 lg:w-[160px]"
        >
          <Image
            src="/images/orbit-craft-logo.jpeg"
            alt="Orbit Craft – Real Estate in Dhaka"
            fill
            priority
            sizes="(max-width: 640px) 88px, (max-width: 1024px) 124px, 160px"
            className="object-contain object-left"
          />
        </Link>

        <NavLinks links={NAV_LINKS} className="hidden lg:block" />

        <div className="hidden lg:block">
          <Button href="/appointment" variant="navy" arrow="up-right">
            Book For an appointment
          </Button>
        </div>

        <MobileMenu links={NAV_LINKS} />
      </div>
      <ScrollShrink />
    </header>
  );
}
