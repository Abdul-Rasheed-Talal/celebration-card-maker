"use client";

import { useEffect } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import type { InteractiveTheme } from "@/lib/interactive-themes";

/**
 * Accept celebration: dual confetti bursts and the viral creator CTA.
 */
export default function Celebration({
  theme,
}: {
  theme: InteractiveTheme;
}) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const colors = [
      theme.vars["--ic-accent"],
      theme.vars["--ic-gold"],
      "#ffffff",
    ].filter(Boolean) as string[];
    confetti({ particleCount: 130, spread: 80, origin: { y: 0.65 }, colors });
    const t = window.setTimeout(() => {
      confetti({ particleCount: 70, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors });
      confetti({ particleCount: 70, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors });
    }, 350);
    return () => window.clearTimeout(t);
  }, [theme]);

  return (
    <div className="ic-celebration">
      <span className="ic-celebration-motif" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="44" height="44" fill="currentColor">
          <path d={theme.motifPath} />
        </svg>
      </span>
      <h2>Yay! Thank You for Forgiving Me! ❤️</h2>
      <div className="ic-celebration-actions">
        <Link
          href="/sorry/"
          className="ic-btn ic-btn-yes"
        >
          Create Your Own Sorry Page ❤️
        </Link>
      </div>
    </div>
  );
}
