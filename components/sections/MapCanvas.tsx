"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { MapProject } from "./MapLoader";

type MapsLatLng = new (lat: number, lng: number) => object;
type MapsMap = { setCenter: (center: object) => void; setZoom: (zoom: number) => void };
type MapsMarker = { addListener: (event: string, handler: () => void) => void };
type MapsApi = {
  Map: new (element: HTMLElement, options: object) => MapsMap;
  Marker: new (options: object) => MapsMarker;
  LatLng: MapsLatLng;
};

declare global {
  interface Window {
    google?: { maps: MapsApi };
    __orbitMapReady?: () => void;
  }
}

const greyStyles = [
  { elementType: "geometry", stylers: [{ color: "#F5F3EE" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#5B6573" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#FFFFFF" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#E3E0D8" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#DCE3EA" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
];

export function MapCanvas({ projects }: { projects: MapProject[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<MapProject | null>(null);
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  useEffect(() => {
    if (!apiKey || !containerRef.current) return;
    const container = containerRef.current;
    let cancelled = false;

    const init = () => {
      if (cancelled || !window.google?.maps || !container) return;
      const { Map, Marker, LatLng } = window.google.maps;
      const map = new Map(container, {
        center: new LatLng(23.8103, 90.4125),
        zoom: 11,
        styles: greyStyles,
        disableDefaultUI: true,
        gestureHandling: "cooperative",
      });
      for (const project of projects) {
        if (project.latitude === null || project.longitude === null) continue;
        const marker = new Marker({
          position: new LatLng(project.latitude, project.longitude),
          map,
          title: project.name,
          icon: {
            path: "M0 0 C 6 0 12 6 12 12 C 12 20 0 28 0 28 C 0 28 -12 20 -12 12 C -12 6 -6 0 0 0 Z",
            fillColor: project.name === selected?.name ? "#C4933F" : "#082848",
            fillOpacity: 1,
            strokeColor: "#FFFFFF",
            strokeWeight: 2,
            scale: 0.7,
            anchor: [0, 28],
          },
        });
        marker.addListener("click", () => {
          setSelected(project);
          map.setCenter(new LatLng(project.latitude ?? 23.8103, project.longitude ?? 90.4125));
          map.setZoom(13);
        });
      }
    };

    if (window.google?.maps) {
      init();
    } else {
      window.__orbitMapReady = init;
      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&callback=__orbitMapReady`;
      script.async = true;
      document.head.appendChild(script);
    }
    return () => {
      cancelled = true;
      delete window.__orbitMapReady;
    };
  }, [apiKey, projects, selected?.name]);

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" role="img" aria-label="Map of Orbit Craft project locations in Dhaka" />
      {selected && (
        <div className="absolute bottom-4 left-4 z-10 max-w-xs rounded-card bg-white p-4 shadow-lg">
          <p className="eyebrow">{selected.tagline}</p>
          <p className="mt-2 font-serif text-xl text-navy">{selected.name}</p>
          <Link href={`/projects/${selected.slug}`} className="mt-2 inline-block text-sm font-medium text-navy underline">
            View project
          </Link>
        </div>
      )}
    </div>
  );
}
