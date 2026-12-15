"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import confetti from "canvas-confetti";
import { useEventState } from "./EventThemeProvider";

export type GiftTemplate = {
  id: string;
  title: string;
  background: string;
  alt: string;
};

export type GiftPack = {
  /** Rotating pool; 3 are shown, offset by day so each day differs. */
  templates: GiftTemplate[];
  videoTemplateId?: string;
  videoTitle?: string;
};

/**
 * Peak-day gift-box reveal (design §1.4): tap the gift box, confetti,
 * curated 3-template pack + the occasion's animated video card +
 * pre-written message. One reveal per day (localStorage); the revealed
 * pack stays visible for the rest of that day.
 */
export default function GiftBox({ packs }: { packs: Record<string, GiftPack> }) {
  const { primary } = useEventState();
  const [justOpened, setJustOpened] = useState(false);

  const eventId = primary?.def.id;
  const isPeak = primary?.phase === "peak";
  const pack = eventId ? packs[eventId] : undefined;
  const dayKey = primary ? `qc-gift-${primary.dateISO}-${primary.def.id}` : null;

  const revealedBefore = useSyncExternalStore(
    () => () => {},
    () => {
      if (!dayKey) return false;
      try {
        return window.localStorage.getItem(dayKey) === "1";
      } catch {
        return false;
      }
    },
    () => false,
  );
  const revealed = justOpened || revealedBefore;

  if (!primary || !isPeak || !pack || pack.templates.length === 0) return null;

  const { def } = primary;
  // Rotate the pack by event date so multi-day peaks show different picks.
  const dayOfYear = Math.floor(Date.parse(primary.dateISO) / 86400000);
  const pool = pack.templates;
  const picks = [0, 1, 2].map((i) => pool[(dayOfYear + i) % pool.length]);

  const open = () => {
    setJustOpened(true);
    if (dayKey) {
      try {
        window.localStorage.setItem(dayKey, "1");
      } catch {
        /* private mode — reveal still works for this view */
      }
    }
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      confetti({
        particleCount: 130,
        spread: 75,
        origin: { y: 0.35 },
        colors: [def.theme.accent, "#c2983b", "#ffffff", def.theme.tint],
      });
    }
  };

  return (
    <section className="gift-box-section" aria-label={`${def.name} gift`}>
      {!revealed ? (
        <button type="button" className="gift-box-button" onClick={open}>
          <span className="gift-box-icon" aria-hidden="true">
            <svg viewBox="0 0 48 48" width="44" height="44" fill="none">
              <rect x="6" y="18" width="36" height="8" rx="2" fill="currentColor" opacity="0.85" />
              <rect x="9" y="26" width="30" height="16" rx="2" fill="currentColor" />
              <rect x="21" y="18" width="6" height="24" fill="#c2983b" />
              <path
                d="M24 18c-6 0-9-2.6-9-6 0-2.4 1.8-4 4-4 3.4 0 5 4.6 5 10zm0 0c6 0 9-2.6 9-6 0-2.4-1.8-4-4-4-3.4 0-5 4.6-5 10z"
                fill="#c2983b"
              />
            </svg>
          </span>
          <span className="gift-box-text">
            <strong>A {def.name} gift for you</strong>
            <span>Tap to open today&rsquo;s free card pack</span>
          </span>
        </button>
      ) : (
        <div className="gift-pack">
          <p className="eyebrow">Your {def.name} gift pack</p>
          <p className="gift-pack-message">“{def.gift.message}”</p>
          <div className="gift-pack-grid">
            {picks.map((template) => (
              <Link
                key={template.id}
                href={`/editor/${template.id}`}
                className="gift-pack-card"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={template.background} alt={template.alt} loading="lazy" />
                <span>{template.title}</span>
              </Link>
            ))}
            {pack.videoTemplateId ? (
              <Link
                href={`/video-editor/${pack.videoTemplateId}`}
                className="gift-pack-card gift-pack-video"
              >
                <span className="gift-pack-play" aria-hidden="true">
                  ▶
                </span>
                <span>{pack.videoTitle ?? `${def.name} animated video card`}</span>
              </Link>
            ) : null}
          </div>
          <p className="gift-pack-note">
            Free to personalise and download — a new pack tomorrow.
          </p>
        </div>
      )}
    </section>
  );
}
