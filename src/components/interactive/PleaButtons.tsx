"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import type { InteractiveTheme } from "@/lib/interactive-themes";

/**
 * 5-stage No escalation with expressive mood face:
 * 0: hopeful -> 1-2: pleading puppy eyes -> 3-4: dramatic teardrop -> 5+: relieved surrender!
 */
const SURRENDER_AT = 5;

function MoodBadge({ attempts, surrendered }: { attempts: number; surrendered: boolean }) {
  return (
    <div className={`ic-mood-badge${attempts > 0 && !surrendered ? " ic-mood-wobble" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 64 64" width="54" height="54" fill="none">
        <circle cx="32" cy="32" r="28" fill="var(--ic-soft)" stroke="var(--ic-accent)" strokeWidth="2.4" />
        {/* Blush cheeks */}
        <ellipse cx="18" cy="37" rx="4.5" ry="2.8" fill="var(--ic-accent)" opacity="0.28" />
        <ellipse cx="46" cy="37" rx="4.5" ry="2.8" fill="var(--ic-accent)" opacity="0.28" />
        {surrendered ? (
          <>
            {/* Happy closed-arc eyes & big grin */}
            <path d="M18 28 Q22 23 26 28" stroke="var(--ic-ink)" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M38 28 Q42 23 46 28" stroke="var(--ic-ink)" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M22 39 Q32 49 42 39" stroke="var(--ic-accent)" strokeWidth="3" strokeLinecap="round" />
          </>
        ) : attempts >= 3 ? (
          <>
            {/* Dramatic puppy eyes + teardrop */}
            <circle cx="22" cy="28" r="4.5" fill="var(--ic-ink)" />
            <circle cx="20.6" cy="26.5" r="1.6" fill="#fff" />
            <circle cx="42" cy="28" r="4.5" fill="var(--ic-ink)" />
            <circle cx="40.6" cy="26.5" r="1.6" fill="#fff" />
            <path d="M47 34 C49 38 49 41 47 41 C45 41 45 38 47 34 Z" fill="#60a5fa" />
            <path d="M25 43 Q32 38 39 43" stroke="var(--ic-ink)" strokeWidth="2.6" strokeLinecap="round" />
          </>
        ) : attempts >= 1 ? (
          <>
            {/* Pleading eyes & tilted brows */}
            <path d="M17 22 L25 24" stroke="var(--ic-ink)" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M47 22 L39 24" stroke="var(--ic-ink)" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="22" cy="29" r="3.8" fill="var(--ic-ink)" />
            <circle cx="21" cy="27.8" r="1.3" fill="#fff" />
            <circle cx="42" cy="29" r="3.8" fill="var(--ic-ink)" />
            <circle cx="41" cy="27.8" r="1.3" fill="#fff" />
            <path d="M26 42 Q32 39 38 42" stroke="var(--ic-ink)" strokeWidth="2.5" strokeLinecap="round" />
          </>
        ) : (
          <>
            {/* Hopeful eyes & gentle smile */}
            <circle cx="22" cy="28" r="3.4" fill="var(--ic-ink)" />
            <circle cx="42" cy="28" r="3.4" fill="var(--ic-ink)" />
            <path d="M24 40 Q32 45 40 40" stroke="var(--ic-ink)" strokeWidth="2.6" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
}

export default function PleaButtons({
  theme,
  onAccept,
  compact = false,
  exact = false,
}: {
  theme: InteractiveTheme;
  onAccept: () => void;
  compact?: boolean;
  exact?: boolean;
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
    const maxY = compact ? 36 : 60;
    const nextX = (Math.random() * 2 - 1) * maxX;
    const nextY = (Math.random() * 2 - 1) * maxY;
    setOffset({ x: nextX, y: nextY });
  }, [compact, reducedMotion, surrendered]);

  const noScale = surrendered ? 1 : Math.max(0.48, 1 - attempts * 0.13);
  const yesScale = 1 + Math.min(attempts, SURRENDER_AT) * (compact ? 0.04 : 0.07);

  return (
    <div className="ic-plea">
      {!compact && !exact ? <MoodBadge attempts={attempts} surrendered={surrendered} /> : null}
      {!exact ? (
        <p className="ic-plea-line" aria-live="polite">
          {theme.pleaStages[stage]}
        </p>
      ) : null}
      <div className={`ic-plea-arena${compact ? " ic-plea-arena-compact" : ""}`} ref={arenaRef}>
        <button
          type="button"
          className={`ic-btn ic-btn-yes${attempts >= 3 && !surrendered ? " ic-btn-pulse" : ""}`}
          style={{ transform: `scale(${yesScale})` }}
          onClick={onAccept}
        >
          {exact ? "Yes, I Forgive You ❤️" : theme.yesLabel}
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
          {exact ? "No 😢" : noLabel}
        </button>
      </div>
    </div>
  );
}
