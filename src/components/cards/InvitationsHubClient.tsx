"use client";

import Link from "next/link";
import { useState } from "react";
import TemplateCard from "./TemplateCard";
import type { CardTemplate, NavCategory } from "@/lib/types";

type GroupItem = {
  category: NavCategory;
  templates: CardTemplate[];
};

export default function InvitationsHubClient({ groups }: { groups: GroupItem[] }) {
  const [selectedSlug, setSelectedSlug] = useState<string>("all");

  const visibleTemplates =
    selectedSlug === "all"
      ? groups.flatMap((g) => g.templates.slice(0, 3))
      : groups.find((g) => g.category.slug === selectedSlug)?.templates ?? [];

  const activeCategory =
    selectedSlug === "all"
      ? null
      : groups.find((g) => g.category.slug === selectedSlug)?.category ?? null;

  return (
    <div>
      <div
        className="filter-pills occasion-filter-bar"
        role="tablist"
        aria-label="Filter invitation cards by event"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedSlug === "all"}
          className={selectedSlug === "all" ? "pill-active" : ""}
          onClick={() => setSelectedSlug("all")}
        >
          All Invitations
        </button>
        {groups.map(({ category, templates }) => (
          <button
            key={category.slug}
            type="button"
            role="tab"
            aria-selected={selectedSlug === category.slug}
            className={selectedSlug === category.slug ? "pill-active" : ""}
            onClick={() => setSelectedSlug(category.slug)}
          >
            {category.event.replace(" Invitation", "")} ({templates.length})
          </button>
        ))}
      </div>

      {activeCategory ? (
        <div className="gallery-header">
          <h2>{activeCategory.name}</h2>
          <Link className="text-link" href={`/${activeCategory.slug}`}>
            Open full {activeCategory.name.toLowerCase()} page →
          </Link>
        </div>
      ) : null}

      <div className="template-grid">
        {visibleTemplates.map((template, index) => (
          <TemplateCard key={template.id} template={template} eager={index < 4} />
        ))}
      </div>
    </div>
  );
}
