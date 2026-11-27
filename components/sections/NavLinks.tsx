"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";

export type NavLink = { label: string; href: string };

export function NavLinks({ links, className }: { links: NavLink[]; className?: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Primary" className={className}>
      <ul className="flex items-center gap-6 xl:gap-8">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                prefetch
                aria-current={active ? "page" : undefined}
                className={clsx(
                  "relative inline-flex min-h-11 items-center whitespace-nowrap text-[13px] font-medium transition-colors after:absolute after:bottom-1 after:left-0 after:h-[2px] after:w-full after:origin-left after:bg-gold after:transition-transform",
                  active
                    ? "text-navy after:scale-x-100"
                    : "text-body-gray after:scale-x-0 hover:text-navy hover:after:scale-x-100",
                )}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
