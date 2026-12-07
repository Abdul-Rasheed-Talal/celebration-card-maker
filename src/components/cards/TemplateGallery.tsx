"use client";

import { useState } from "react";
import TemplateCard from "./TemplateCard";
import type { CardTemplate } from "@/lib/types";

type FilterMode = "all" | "photo" | "text";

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

  const filtered = templates.filter((t) => {
    if (filter === "photo") return Boolean(t.photoWindow);
    if (filter === "text") return !t.photoWindow;
    return true;
  });

  const photoCount = templates.filter((t) => Boolean(t.photoWindow)).length;
  const textCount = templates.length - photoCount;

  return (
    <section className="section-block">
      <div className="gallery-header">
        {heading ? <h2>{heading}</h2> : null}
        {showFilters && photoCount > 0 && textCount > 0 ? (
          <div className="filter-pills" role="group" aria-label="Filter card designs">
            <button
              type="button"
              className={filter === "all" ? "pill-active" : ""}
              onClick={() => setFilter("all")}
            >
              All ({templates.length})
            </button>
            <button
              type="button"
              className={filter === "photo" ? "pill-active" : ""}
              onClick={() => setFilter("photo")}
            >
              Photo Frame ({photoCount})
            </button>
            <button
              type="button"
              className={filter === "text" ? "pill-active" : ""}
              onClick={() => setFilter("text")}
            >
              No Photo Needed ({textCount})
            </button>
          </div>
        ) : null}
      </div>
      <div className="template-grid">
        {filtered.map((template, index) => (
          <TemplateCard key={template.id} template={template} eager={index < 2} />
        ))}
      </div>
    </section>
  );
}
