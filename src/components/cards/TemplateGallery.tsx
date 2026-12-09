"use client";

import { useState } from "react";
import TemplateCard from "./TemplateCard";
import type { CardTemplate } from "@/lib/types";

type FilterMode = "all" | "portrait" | "square" | "landscape" | "text";

export default function TemplateGallery({
  templates,
  heading,
  showFilters = false,
}: {
  templates: CardTemplate[];
  heading?: string;
  showFilters?: boolean;
}) {
  const [filter, setFilter] = useState<FilterMode>("all");

  const isLandscape = (t: CardTemplate) => t.width > t.height;
  const isSquare = (t: CardTemplate) => Math.abs(t.width - t.height) < 10;

  const filtered = templates.filter((t) => {
    if (filter === "landscape") return isLandscape(t);
    if (filter === "square") return isSquare(t);
    if (filter === "portrait") return !isLandscape(t) && !isSquare(t);
    if (filter === "text") return !t.photoWindow;
    return true;
  });

  const landscapeCount = templates.filter(isLandscape).length;
  const squareCount = templates.filter(isSquare).length;
  const textCount = templates.filter((t) => !t.photoWindow).length;

  return (
    <section className="section-block">
      <div className="gallery-header">
        {heading ? <h2>{heading}</h2> : null}
        {showFilters && templates.length > 4 ? (
          <div className="filter-pills" role="group" aria-label="Filter card layouts">
            <button
              type="button"
              className={filter === "all" ? "pill-active" : ""}
              onClick={() => setFilter("all")}
            >
              All ({templates.length})
            </button>
            <button
              type="button"
              className={filter === "portrait" ? "pill-active" : ""}
              onClick={() => setFilter("portrait")}
            >
              Portrait 3:4
            </button>
            {squareCount > 0 ? (
              <button
                type="button"
                className={filter === "square" ? "pill-active" : ""}
                onClick={() => setFilter("square")}
              >
                Square 1:1
              </button>
            ) : null}
            {landscapeCount > 0 ? (
              <button
                type="button"
                className={filter === "landscape" ? "pill-active" : ""}
                onClick={() => setFilter("landscape")}
              >
                Landscape 16:9
              </button>
            ) : null}
            {textCount > 0 ? (
              <button
                type="button"
                className={filter === "text" ? "pill-active" : ""}
                onClick={() => setFilter("text")}
              >
                Art Print
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
      <div className={`template-grid ${filter === "landscape" ? "template-grid-wide" : ""}`}>
        {filtered.map((template, index) => (
          <TemplateCard key={template.id} template={template} eager={index < 2} />
        ))}
      </div>
    </section>
  );
}
