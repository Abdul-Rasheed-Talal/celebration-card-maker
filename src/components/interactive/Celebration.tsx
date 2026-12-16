"use client";

import { useEffect } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import type { SorryPayload } from "@/lib/interactive-card";
import type { InteractiveTheme } from "@/lib/interactive-themes";

/**
 * Accept celebration: dual confetti bursts, sender's thank-you note,
 * replay button, WhatsApp reply, and viral CTA back to creator.
 */
export default function Celebration({
  theme,
  payload,
  onReplay,
}: {
  theme: InteractiveTheme;
  payload: SorryPayload;
  onReplay?: () => void;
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

  const thanks =
    payload.a.trim() ||
    "Thank you for forgiving me. It means the world to me.";
  const whatsappText = encodeURIComponent(
    `Okay ${payload.from || "you"}, I accept your sorry 💛`,
  );

  return (
    <div className="ic-celebration">
      <span className="ic-celebration-motif" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="44" height="44" fill="currentColor">
          <path d={theme.motifPath} />
        </svg>
      </span>
      <h2>{theme.celebrateHeadline}</h2>
      <p className="ic-celebration-thanks">{thanks}</p>
      {payload.from ? <p className="ic-signoff">— {payload.from}</p> : null}
      <div className="ic-celebration-actions">
        <a
          href={`https://wa.me/?text=${whatsappText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="ic-btn ic-btn-yes"
        >
          Reply to {payload.from || "them"} on WhatsApp
        </a>
        <Link href="/sorry/" className="ic-btn ic-btn-ghost">
          Make your own sorry card
        </Link>
        <div className="ic-celebration-sublinks">
          {onReplay ? (
            <button type="button" className="ic-celebration-home" onClick={onReplay}>
              Replay card ↻
            </button>
          ) : null}
          <Link href="/" className="ic-celebration-home">
            Browse free greeting cards
          </Link>
        </div>
      </div>
    </div>
  );
}
