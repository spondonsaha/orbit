"use client";

import { useEffect } from "react";

export function ScrollShrink() {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>("[data-site-header]");
    if (!header) return;

    let frame = 0;
    let shrunk = false;

    const apply = () => {
      const next = window.scrollY > 24;
      if (next === shrunk) return;
      shrunk = next;
      header.classList.toggle("is-shrunk", next);
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        apply();
      });
    };

    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
