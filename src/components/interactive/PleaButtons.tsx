"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import type { InteractiveTheme } from "@/lib/interactive-themes";

/**
 * The viral core (design §2.5 stage 3): 5-stage No escalation.
 *  1 dodge → 2 shrink No / grow Yes → 3 label cycling → 4 tiny/grey No,
 *  pulsing Yes → 5+ surrender (No becomes a second Yes).
 *
 * Guardrails: reduced-motion users get shrink/fade only (no dodging);
 * keyboard users are capped — Enter/Space on No counts attempts without
 * moving focus, and after surrender both buttons accept. The No button
 * moves inside a bounded arena so it never traps page scrolling: touch
 * dodge fires on touchstart, then the tap is swallowed, page scroll
 * (touchmove) is untouched.
 */

const SURRENDER_AT = 5;

export default function PleaButtons({
  theme,
  onAccept,
}: {
  theme: InteractiveTheme;
  onAccept: () => void;
}) {
  const [attempts, setAttempts] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const arenaRef = useRef<HTMLDivElement>(null);
  const noRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

  const surrendered = attempts >= SURRENDER_AT;
  const stage = Math.min(attempts, theme.pleaStages.length - 1);
  const noLabel = theme.noLabels[Math.min(attempts, theme.noLabels.length - 1)];

  const dodge = useCallback(() => {
    if (surrendered) return;
    setAttempts((n) => n + 1);
    if (reducedMotion) return;
    const arena = arenaRef.current;
    const btn = noRef.current;
    if (!arena || !btn) return;
    const arenaRect = arena.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const maxX = Math.max(0, (arenaRect.width - btnRect.width) / 2 - 8);
    const maxY = 64;
    const nextX = (Math.random() * 2 - 1) * maxX;
    const nextY = (Math.random() * 2 - 1) * maxY;
    setOffset({ x: nextX, y: nextY });
  }, [reducedMotion, surrendered]);

  const noScale = surrendered ? 1 : Math.max(0.45, 1 - attempts * 0.14);
  const yesScale = 1 + Math.min(attempts, SURRENDER_AT) * 0.07;

  return (
    <div className="ic-plea">
      <p className="ic-plea-line" aria-live="polite">
        {theme.pleaStages[stage]}
      </p>
      <div className="ic-plea-arena" ref={arenaRef}>
        <button
          type="button"
          className={`ic-btn ic-btn-yes${attempts >= 3 && !surrendered ? " ic-btn-pulse" : ""}`}
          style={{ transform: `scale(${yesScale})` }}
          onClick={onAccept}
        >
          {theme.yesLabel}
        </button>
        <button
          type="button"
          ref={noRef}
          className={`ic-btn ${surrendered ? "ic-btn-yes" : "ic-btn-no"}`}
          style={{
            transform: `translate(${surrendered ? 0 : offset.x}px, ${surrendered ? 0 : offset.y}px) scale(${noScale})`,
            opacity: surrendered ? 1 : Math.max(0.55, 1 - attempts * 0.1),
          }}
          aria-label={surrendered ? "Okay fine, I accept" : "No"}
          onMouseEnter={surrendered ? undefined : dodge}
          onTouchStart={
            surrendered
              ? undefined
              : (e) => {
                  e.preventDefault();
                  dodge();
                }
          }
          onClick={surrendered ? onAccept : dodge}
        >
          {noLabel}
        </button>
      </div>
    </div>
  );
}
