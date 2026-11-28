"use client";

import { useEffect, useRef, useState } from "react";

type SaveDataNavigator = Navigator & { connection?: { saveData?: boolean } };

export function VideoController() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as SaveDataNavigator).connection?.saveData ?? false;
    const smallScreen = window.matchMedia("(max-width: 767px)").matches;
    if (reduceMotion || saveData || smallScreen) return;

    const timer = globalThis.setTimeout(() => setMounted(true), 2000);
    return () => globalThis.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          void video.play().catch(() => undefined);
        } else {
          video.pause();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [mounted]);

  if (!mounted) return null;

  const externalUrl = process.env.NEXT_PUBLIC_HERO_VIDEO_URL;

  return (
    <video
      ref={videoRef}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      onCanPlay={() => setReady(true)}
      className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-[900ms] ease-editorial ${
        ready ? "opacity-100" : "opacity-0"
      }`}
    >
      <source src={externalUrl ?? "/video/orbit-craft-hero.mp4"} type="video/mp4" />
    </video>
  );
}
