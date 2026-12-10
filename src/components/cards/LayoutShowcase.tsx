"use client";

import { useState } from "react";
import TemplateCard from "./TemplateCard";
import type { CardTemplate } from "@/lib/types";

type ShowcaseTab = "bento" | "landscape" | "square" | "portrait" | "fineart";

export default function LayoutShowcase({
  bentoCards,
  landscapeCards,
  squareCards,
  portraitCards,
  fineArtCards,
}: {
  bentoCards: CardTemplate[];
  landscapeCards: CardTemplate[];
  squareCards: CardTemplate[];
  portraitCards: CardTemplate[];
  fineArtCards: CardTemplate[];
}) {
  const [tab, setTab] = useState<ShowcaseTab>("bento");

  const activeCards =
    tab === "bento"
      ? bentoCards
      : tab === "landscape"
        ? landscapeCards
        : tab === "square"
          ? squareCards
          : tab === "fineart"
            ? fineArtCards
            : portraitCards;

  return (
    <div>
      <div
        className="filter-pills occasion-filter-bar layout-tab-bar"
        role="tablist"
        aria-label="Browse cards by format"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "bento"}
          className={tab === "bento" ? "pill-active" : ""}
          onClick={() => setTab("bento")}
        >
          Featured Mix
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "portrait"}
          className={tab === "portrait" ? "pill-active" : ""}
          onClick={() => setTab("portrait")}
        >
          Portrait (3:4)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "square"}
          className={tab === "square" ? "pill-active" : ""}
          onClick={() => setTab("square")}
        >
          Square (1:1)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "landscape"}
          className={tab === "landscape" ? "pill-active" : ""}
          onClick={() => setTab("landscape")}
        >
          Widescreen (16:9)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "fineart"}
          className={tab === "fineart" ? "pill-active" : ""}
          onClick={() => setTab("fineart")}
        >
          Fine-Art Prints
        </button>
      </div>

      {tab === "bento" ? (
        <div className="bento-showcase-grid">
          {bentoCards.map((card, index) => {
            const isWide = card.width > card.height;
            return (
              <div
                key={card.id}
                className={`bento-item ${isWide ? "bento-span-2" : ""}`}
              >
                <TemplateCard template={card} eager={index < 2} />
              </div>
            );
          })}
        </div>
      ) : (
        <div
          className={
            tab === "landscape"
              ? "template-grid template-grid-wide"
              : "template-grid"
          }
        >
          {activeCards.map((card, index) => (
            <TemplateCard key={card.id} template={card} eager={index < 2} />
          ))}
        </div>
      )}
    </div>
  );
}
