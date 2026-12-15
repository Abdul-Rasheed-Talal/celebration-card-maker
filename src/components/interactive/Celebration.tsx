"use client";

import { useEffect } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import type { SorryPayload } from "@/lib/interactive-card";
import type { InteractiveTheme } from "@/lib/interactive-themes";

/**
 * Accept celebration (design §2.5 stage 4): confetti, sender's thanks
 * message, viral-loop CTA back to the creator.
 */
export default function Celebration({
  theme,
  payload,
}: {
  theme: InteractiveTheme;
  payload: SorryPayload;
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
        <Link href="/sorry" className="ic-btn ic-btn-yes">
          Send a sorry card to someone
        </Link>
        <a
          href={`https://wa.me/?text=${whatsappText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="ic-btn ic-btn-ghost"
        >
          Tell {payload.from || "them"} on WhatsApp
        </a>
        <Link href="/" className="ic-celebration-home">
          Or make a free greeting card
        </Link>
      </div>
    </div>
  );
}
