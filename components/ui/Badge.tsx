import { clsx } from "clsx";

export function Badge({
  children,
  variant = "light",
  className,
}: {
  children: React.ReactNode;
  variant?: "light" | "navy" | "gold";
  className?: string;
}) {
  return (
    <span
      className={clsx(
        "inline-flex min-h-8 items-center px-3 text-[11px] font-semibold uppercase tracking-[0.08em]",
        variant === "light" && "bg-white text-navy",
        variant === "navy" && "bg-navy text-white",
        variant === "gold" && "bg-gold text-navy",
        className,
      )}
    >
      {children}
    </span>
  );
}
