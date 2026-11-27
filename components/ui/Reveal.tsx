"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export function Reveal({
  children,
  delay = 0,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li";
}) {
  const reduceMotion = useReducedMotion();
  const animation = {
    className,
    initial: { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] as const },
  };
  if (reduceMotion) {
    return as === "li" ? <li className={className}>{children}</li> : <div className={className}>{children}</div>;
  }
  return as === "li" ? <motion.li {...animation}>{children}</motion.li> : <motion.div {...animation}>{children}</motion.div>;
}
