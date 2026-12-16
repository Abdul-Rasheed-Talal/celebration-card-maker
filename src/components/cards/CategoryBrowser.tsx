"use client";

import Link from "next/link";
import { useState } from "react";
import CardRenderer from "./CardRenderer";
import { getSamplePreview } from "@/lib/sample-previews";
import { OCCASION_GROUPS, type OccasionGroupKey } from "@/lib/site";
import type { CardTemplate, NavCategory } from "@/lib/types";

type Item = {
  category: NavCategory;
  previewTemplate: CardTemplate | null;
  count: number;
};

export default function CategoryBrowser({ items }: { items: Item[] }) {
  const [activeGroup, setActiveGroup] = useState<OccasionGroupKey>("all");

  const activeSlugs =
    OCCASION_GROUPS.find((g) => g.key === activeGroup)?.slugs ?? [];

  const visibleItems =
    activeGroup === "all"
      ? items
      : items.filter((item) => activeSlugs.includes(item.category.slug));

  return (
    <div>
      <div className="filter-pills occasion-filter-bar" role="tablist" aria-label="Filter occasions by type">
        {OCCASION_GROUPS.map((group) => (
          <button
            key={group.key}
            type="button"
            role="tab"
            aria-selected={activeGroup === group.key}
            className={activeGroup === group.key ? "pill-active" : ""}
            onClick={() => setActiveGroup(group.key)}
          >
            {group.label}
          </button>
        ))}
      </div>

      <div className="category-grid">
        {visibleItems.map(({ category, previewTemplate, count }) => {
          const sample = previewTemplate ? getSamplePreview(previewTemplate) : null;
          return (
            <Link className="category-card" href={`/${category.slug}`} key={category.slug}>
              {previewTemplate ? (
                <CardRenderer
                  template={previewTemplate}
                  photoSrc={sample?.photoSrc || undefined}
                  values={sample?.values}
                />
              ) : null}
              <span className="category-card-copy">
                <strong>{category.name}</strong>
                <span>
                  {category.slug === "ad-banner-maker"
                    ? `${count} sale, product & social banners`
                    : category.slug.endsWith("-invitations")
                      ? `${count} luxury invites · Date & Venue`
                      : `${count} designs + video card`}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
