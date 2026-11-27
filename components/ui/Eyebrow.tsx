import { clsx } from "clsx";
import type { ReactNode } from "react";

export function Eyebrow({
  children,
  className,
  as: Tag = "p",
}: {
  children: ReactNode;
  className?: string;
  as?: "p" | "span" | "div";
}) {
  return <Tag className={clsx("eyebrow", className)}>{children}</Tag>;
}
