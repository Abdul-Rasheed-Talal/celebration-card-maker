"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

const STORAGE_KEY = "quickcard-cookie-consent-v1";
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function getSnapshot(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return "essential";
  }
}

function getServerSnapshot(): string | null {
  // Returning a non-null sentinel on SSR keeps the banner hidden until client hydration
  return "ssr";
}

export default function CookieConsent() {
  const consent = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const choose = (choice: "accepted" | "essential") => {
    try {
      window.localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
    listeners.forEach((listener) => listener());
  };

  if (consent !== null) return null;

  return (
    <div className="cookie-banner" role="dialog" aria-label="Cookie preferences">
      <div className="cookie-banner-inner">
        <p>
          QuickCard processes your card text and photos locally in your browser. We may use
          essential cookies, analytics, and Google AdSense ads to keep this tool free. Read our{" "}
          <Link href="/privacy-policy">Privacy Policy</Link> and{" "}
          <Link href="/cookie-policy">Cookie Policy</Link>.
        </p>
        <div className="cookie-banner-actions">
          <button
            type="button"
            className="button button-secondary cookie-btn"
            onClick={() => choose("essential")}
          >
            Essential Only
          </button>
          <button
            type="button"
            className="button button-primary cookie-btn"
            onClick={() => choose("accepted")}
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
