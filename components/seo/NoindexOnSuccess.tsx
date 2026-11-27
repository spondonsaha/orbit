"use client";

import { useEffect } from "react";

export function NoindexOnSuccess({ active }: { active: boolean }) {
  useEffect(() => {
    if (!active) return;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "robots";
      document.head.appendChild(meta);
    }
    meta.content = "noindex, nofollow";
    return () => {
      meta?.remove();
    };
  }, [active]);
  return null;
}
