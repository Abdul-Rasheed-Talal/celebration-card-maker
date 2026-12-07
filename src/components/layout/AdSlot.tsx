"use client";

import { useEffect, useRef } from "react";
import { getAdsenseClient } from "@/lib/site";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * Production Google AdSense slot.
 * Renders nothing (zero ugly placeholder boxes, zero AdSense policy issues)
 * until NEXT_PUBLIC_ADSENSE_CLIENT and a real slot ID are configured.
 * Reserves vertical space when active to prevent Cumulative Layout Shift (CLS).
 */
export default function AdSlot({
  slot,
  format = "auto",
  label = "Advertisement",
}: {
  slot?: string;
  format?: "auto" | "horizontal" | "rectangle";
  label?: string;
}) {
  const client = getAdsenseClient();
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!client || !slot || pushedRef.current) return;
    pushedRef.current = true;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
    } catch {
      // Ad blockers or offline environments safely ignored
    }
  }, [client, slot]);

  if (!client || !slot) {
    return null;
  }

  return (
    <aside className={`ad-slot ad-slot-${format}`} aria-label={label}>
      <span className="ad-slot-label">{label}</span>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
