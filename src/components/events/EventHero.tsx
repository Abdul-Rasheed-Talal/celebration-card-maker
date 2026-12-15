"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import HeroCardShowcase from "@/components/cards/HeroCardShowcase";
import { useEventState } from "./EventThemeProvider";
import type { CardTemplate } from "@/lib/types";

/**
 * Event-aware hero pieces. Server renders the generic copy/deck/pills
 * (indexable, stable for crawlers); after mount these swap to the active
 * event's treatment when one is in window.
 */

export function EventHeroCopy({
  genericEyebrow,
  genericHeadline,
  genericCopy,
  genericCtaHref,
  genericCtaLabel,
  children,
}: {
  genericEyebrow: string;
  genericHeadline: string;
  genericCopy: string;
  genericCtaHref: string;
  genericCtaLabel: string;
  /** Search box etc., rendered between CTA row and pills by the caller. */
  children?: ReactNode;
}) {
  const { primary, preview } = useEventState();

  if (!primary) {
    return (
      <>
        <p className="eyebrow">{genericEyebrow}</p>
        <h1>{genericHeadline}</h1>
        <p className="hero-copy">{genericCopy}</p>
        <div className="hero-cta-row">
          <Link className="button button-primary hero-primary-cta" href={genericCtaHref}>
            {genericCtaLabel}
          </Link>
          <Link className="button button-secondary hero-secondary-cta" href="/videos">
            Video Cards ▶
          </Link>
        </div>
        {children}
      </>
    );
  }

  const { def, phase, daysUntil } = primary;
  const headline =
    phase === "lead"
      ? def.theme.headlineLead
      : phase === "peak"
        ? def.theme.headlinePeak
        : def.theme.headlineTail;
  const countdown =
    phase === "lead"
      ? daysUntil === 1
        ? `Tomorrow is ${def.name}`
        : `${daysUntil} days to ${def.name}`
      : phase === "peak"
        ? `Today is ${def.name}`
        : null;

  return (
    <>
      {preview ? (
        <p className="event-preview-badge">
          Preview — simulated date, not today
        </p>
      ) : null}
      <p className="eyebrow">
        {def.theme.eyebrow}
        {countdown ? <span className="event-countdown-chip">{countdown}</span> : null}
      </p>
      <h1>{headline}</h1>
      <p className="hero-copy">{def.theme.subcopy}</p>
      {def.id === "new-year" ? (
        <p className="event-wishes">Wishing you a bright New Year</p>
      ) : null}
      <div className="hero-cta-row">
        <Link
          className="button button-primary hero-primary-cta"
          href={def.categorySlug ? `/${def.categorySlug}` : genericCtaHref}
        >
          {def.theme.ctaLabel}
        </Link>
        <Link className="button button-secondary hero-secondary-cta" href="/videos">
          Video Cards ▶
        </Link>
      </div>
      {children}
    </>
  );
}

export function EventDeck({
  defaultCards,
  decks,
}: {
  defaultCards: CardTemplate[];
  /** eventId -> 3 hero cards for that event's category */
  decks: Record<string, CardTemplate[]>;
}) {
  const { primary } = useEventState();
  const cards =
    (primary && decks[primary.def.id]?.length ? decks[primary.def.id] : null) ??
    defaultCards;
  // Key forces the showcase rotation to restart cleanly on swap.
  return <HeroCardShowcase key={primary?.def.id ?? "default"} cards={cards} />;
}

export function EventPills({
  pills,
}: {
  pills: { slug: string; event: string }[];
}) {
  const { primary, secondary } = useEventState();
  const highlightSlugs = new Set(
    [primary?.def.categorySlug, secondary?.def.categorySlug].filter(Boolean),
  );
  const ordered = [...pills].sort((a, b) => {
    const rank = (slug: string) =>
      slug === primary?.def.categorySlug ? 0 : slug === secondary?.def.categorySlug ? 1 : 2;
    return rank(a.slug) - rank(b.slug);
  });

  return (
    <div className="hero-pills" aria-label="Popular occasions">
      <Link href="/invitations" className="hero-pill">
        Invitations
      </Link>
      <Link href="/dholki-invitations" className="hero-pill">
        Dholki
      </Link>
      <Link href="/mehndi-invitations" className="hero-pill">
        Mehndi
      </Link>
      {ordered.map((cat) => (
        <Link
          key={cat.slug}
          href={`/${cat.slug}`}
          className={`hero-pill${highlightSlugs.has(cat.slug) ? " hero-pill-event" : ""}`}
        >
          {cat.event}
        </Link>
      ))}
    </div>
  );
}

/**
 * Secondary strip under the hero — e.g. on 25 Dec, Christmas is the
 * primary theme and this acknowledges Quaid-e-Azam Day.
 */
export function EventStrip() {
  const { secondary, preview } = useEventState();
  if (!secondary) return null;
  const { def, phase, daysUntil } = secondary;
  const when =
    phase === "peak"
      ? "Also today"
      : daysUntil === 1
        ? "Also tomorrow"
        : `Also coming up in ${daysUntil} days`;
  return (
    <div className="event-strip" role="note">
      <div className="event-strip-inner">
        <span className="event-strip-flag" aria-hidden="true" />
        <p>
          {preview ? "Preview — " : ""}
          {when}: <strong>{def.name}</strong>
          {def.id === "quaid-e-azam-day"
            ? " — honour the Father of the Nation with a tribute card."
            : ` — send a ${def.name} card.`}
        </p>
        {def.categorySlug ? (
          <Link className="text-link" href={`/${def.categorySlug}`}>
            Browse cards →
          </Link>
        ) : null}
      </div>
    </div>
  );
}
