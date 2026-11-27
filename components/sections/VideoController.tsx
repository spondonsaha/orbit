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
    if (reduceMotion || saveData) return;
    const timer = window.setTimeout(() => setMounted(true), 150);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !ready) return;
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
  }, [ready]);

  if (!mounted) return null;

  const externalUrl = process.env.NEXT_PUBLIC_HERO_VIDEO_URL;

  return (
    <video
      ref={videoRef}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      tabIndex={-1}
      onCanPlay={() => setReady(true)}
      className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-[900ms] ease-editorial ${
        ready ? "opacity-100" : "opacity-0"
      }`}
    >
      {externalUrl ? (
        <source src={externalUrl} type="video/mp4" />
      ) : (
        <>
          <source src="/images/13317474_1080_1920_24fps.mp4" type="video/mp4" />
          <source src="/video/orbit-craft-hero.webm" type="video/webm" />
          <source src="/video/orbit-craft-hero.mp4" type="video/mp4" />
        </>
      )}
    </video>
  );
}
