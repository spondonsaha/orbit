"use client";

import Script from "next/script";
import { useEffect, useState } from "react";

const STORAGE_KEY = "orbit-analytics-consent";

export function ConsentManager() {
  const [choice, setChoice] = useState<"granted" | "denied" | null>(null);
  const [ready, setReady] = useState(false);
  const ga4Id = process.env.NEXT_PUBLIC_GA4_ID;

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    setChoice(saved === "granted" || saved === "denied" ? saved : null);
    setReady(true);
  }, []);

  function decide(value: "granted" | "denied"): void {
    window.localStorage.setItem(STORAGE_KEY, value);
    setChoice(value);
  }

  return (
    <>
      {ready && choice === null && (
        <div
          className="fixed bottom-4 left-4 z-[60] max-w-sm rounded-card border border-divider bg-white p-4 shadow-lg"
          role="region"
          aria-label="Cookie preferences"
        >
          <p className="text-sm text-body-gray">
            We use optional analytics to understand visits. No cookies are set unless you agree.
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => decide("granted")}
              className="min-h-11 rounded-button bg-navy px-4 text-sm font-medium text-white"
            >
              Accept analytics
            </button>
            <button
              type="button"
              onClick={() => decide("denied")}
              className="min-h-11 rounded-button border border-divider px-4 text-sm font-medium text-navy"
            >
              Decline
            </button>
          </div>
        </div>
      )}
      {choice === "granted" && ga4Id && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(ga4Id)});`}
          </Script>
        </>
      )}
    </>
  );
}
