"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogoutButton } from "./LogoutButton";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/appointments", label: "Appointments" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/schedule", label: "Slots & dates" },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminNav({ authenticated }: { authenticated: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  if (!authenticated) return null;

  const linkClasses = (href: string) =>
    clsx(
      "inline-flex min-h-11 items-center rounded-button px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
      isActive(pathname, href)
        ? "bg-white/15 font-medium text-white"
        : "text-white/75 hover:bg-white/10 hover:text-white",
    );

  return (
    <>
      <nav aria-label="Admin" className="hidden items-center gap-1 lg:flex">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className={linkClasses(link.href)} prefetch>
            {link.label}
          </Link>
        ))}
        <span className="ml-2 h-6 w-px bg-white/20" aria-hidden="true" />
        <LogoutButton className="ml-1 px-3 text-white/75 hover:bg-white/10 hover:text-white" />
      </nav>

      <div className="lg:hidden">
        <button
          type="button"
          aria-label={open ? "Close admin navigation" : "Open admin navigation"}
          aria-expanded={open}
          aria-controls="admin-mobile-nav"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex min-h-11 items-center gap-2 rounded-button border border-white/25 px-3 text-sm text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <span aria-hidden="true" className="flex h-4 w-4 flex-col justify-center gap-1">
            <span className={clsx("h-0.5 w-4 bg-white transition-transform", open && "translate-y-[3px] rotate-45")} />
            <span className={clsx("h-0.5 w-4 bg-white transition-opacity", open && "opacity-0")} />
            <span className={clsx("h-0.5 w-4 bg-white transition-transform", open && "-translate-y-[3px] -rotate-45")} />
          </span>
          {open ? "Close" : "Menu"}
        </button>

        <div
          id="admin-mobile-nav"
          className={clsx(
            "absolute inset-x-0 top-full border-b border-white/15 bg-navy px-4 pb-4 pt-2 shadow-xl",
            open ? "block" : "hidden",
          )}
        >
          <nav aria-label="Admin mobile" className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={clsx(linkClasses(link.href), "justify-between")}
                prefetch
              >
                {link.label}
                <span aria-hidden="true" className="text-gold">
                  /
                </span>
              </Link>
            ))}
            <span className="my-2 h-px w-full bg-white/15" aria-hidden="true" />
            <LogoutButton
              className="justify-start px-3 text-white/75 hover:bg-white/10 hover:text-white"
              onNavigate={() => setOpen(false)}
            />
          </nav>
        </div>
      </div>
    </>
  );
}
