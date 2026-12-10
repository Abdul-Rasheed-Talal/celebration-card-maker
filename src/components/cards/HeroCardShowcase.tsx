"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CardRenderer from "./CardRenderer";
import { getSamplePreview } from "@/lib/sample-previews";
import type { CardTemplate } from "@/lib/types";

export default function HeroCardShowcase({ cards }: { cards: CardTemplate[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = cards.length;

  useEffect(() => {
    if (count < 2 || paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % count);
    }, 3200);

    return () => window.clearInterval(timer);
  }, [count, paused]);

  if (count === 0) return null;

  const activeCard = cards[activeIndex] ?? cards[0];

  return (
    <div
      className="hero-deck-wrapper"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="hero-deck" aria-label="Featured personalised card previews">
        {cards.map((card, index) => {
          // Slot 0 = front/top, Slot 1 = right-back, Slot 2 = left-back
          const slot = (index - activeIndex + count) % count;
          const isFront = slot === 0;
          const sample = getSamplePreview(card);

          return (
            <div
              key={card.id}
              className={`hero-deck-card hero-slot-${slot}`}
              aria-hidden={!isFront}
            >
              {isFront ? (
                <Link
                  href={`/editor/${card.id}`}
                  className="hero-deck-link"
                  aria-label={`Personalise ${card.title}`}
                >
                  <CardRenderer
                    template={card}
                    photoSrc={sample.photoSrc || undefined}
                    values={sample.values}
                    eager
                  />
                  <span className="hero-deck-badge">Personalise free →</span>
                </Link>
              ) : (
                <button
                  type="button"
                  className="hero-deck-bring-front"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Preview ${card.title}`}
                >
                  <CardRenderer
                    template={card}
                    photoSrc={sample.photoSrc || undefined}
                    values={sample.values}
                    eager
                  />
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="hero-deck-dots" role="tablist" aria-label="Switch preview card">
        {cards.map((card, index) => (
          <button
            key={card.id}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            className={index === activeIndex ? "deck-dot-active" : ""}
            onClick={() => setActiveIndex(index)}
          >
            <span className="deck-dot-label">{card.occasion}</span>
          </button>
        ))}
      </div>
      <p className="hero-deck-caption">
        Live preview: <strong>{activeCard.title}</strong>
      </p>
    </div>
  );
}
