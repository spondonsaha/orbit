"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const MapCanvas = dynamic(() => import("./MapCanvas").then((module) => module.MapCanvas), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-divider" />,
});

export type MapProject = {
  name: string;
  slug: string;
  latitude: number | null;
  longitude: number | null;
  tagline: string;
};

export function MapLoader({ projects }: { projects: MapProject[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="absolute inset-0">
      {visible && <MapCanvas projects={projects} />}
    </div>
  );
}
