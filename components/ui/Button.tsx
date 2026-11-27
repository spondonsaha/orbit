import { clsx } from "clsx";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight } from "./icons";

export type ButtonProps = {
  children: ReactNode;
  href?: string;
  variant?: "navy" | "gold" | "outline";
  arrow?: "up-right" | "down" | "right" | "none";
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
};

const arrowComponents = {
  "up-right": ArrowUpRight,
  down: ArrowDown,
  right: ArrowRight,
  none: null,
};

export function Button({
  children,
  href,
  variant = "navy",
  arrow = "up-right",
  className,
  type = "button",
  disabled,
  onClick,
  ariaLabel,
}: ButtonProps) {
  const Icon = arrowComponents[arrow];
  const nudge =
    arrow === "down"
      ? "group-hover:translate-y-0.5"
      : arrow === "right"
        ? "group-hover:translate-x-0.5"
        : "group-hover:translate-x-0.5 group-hover:-translate-y-0.5";

  const styles = clsx(
    "group inline-flex min-h-12 items-center justify-center gap-2 rounded-button px-6 py-3 text-sm font-medium tracking-[0.01em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
    variant === "navy" && "bg-navy text-white hover:bg-navy-deep",
    variant === "gold" && "bg-gold text-navy hover:bg-gold-deep",
    variant === "outline" && "border border-navy text-navy hover:bg-navy hover:text-white",
    className,
  );

  const content = (
    <>
      <span>{children}</span>
      {Icon && <Icon className={clsx("h-4 w-4 transition-transform duration-200", nudge)} />}
    </>
  );

  if (href) {
    if (href.startsWith("#") || href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:")) {
      return (
        <a href={href} className={styles} aria-label={ariaLabel}>
          {content}
        </a>
      );
    }
    return (
      <Link href={href} className={styles} aria-label={ariaLabel} prefetch>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={styles}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
    >
      {content}
    </button>
  );
}

export function TextLink({
  children,
  href,
  arrow = "right",
  className,
}: Pick<ButtonProps, "children" | "href" | "arrow" | "className">) {
  const Icon = arrowComponents[arrow];
  const nudge = arrow === "down" ? "group-hover:translate-y-0.5" : "group-hover:translate-x-0.5";
  return (
    <Link
      href={href ?? "/"}
      className={clsx(
        "group inline-flex min-h-11 items-center gap-2 text-sm font-medium text-navy underline decoration-navy/30 underline-offset-4 transition-colors hover:decoration-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy",
        className,
      )}
      prefetch
    >
      <span>{children}</span>
      {Icon && <Icon className={clsx("h-4 w-4 transition-transform duration-200", nudge)} />}
    </Link>
  );
}
