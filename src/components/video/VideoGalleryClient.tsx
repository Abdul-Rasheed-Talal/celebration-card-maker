"use client";

import { useState } from "react";
import VideoTemplateCard from "./VideoTemplateCard";
import { OCCASION_GROUPS, type OccasionGroupKey } from "@/lib/site";
import type { VideoTemplate } from "@/lib/video-templates";

export default function VideoGalleryClient({
  templates,
}: {
  templates: VideoTemplate[];
}) {
  const [activeGroup, setActiveGroup] = useState<OccasionGroupKey>("all");

  const activeSlugs =
    OCCASION_GROUPS.find((g) => g.key === activeGroup)?.slugs ?? [];

  const visible =
    activeGroup === "all"
      ? templates
      : templates.filter((t) => activeSlugs.includes(t.categorySlug));

  return (
    <div>
      <div
        className="filter-pills occasion-filter-bar"
        role="tablist"
        aria-label="Filter animated video cards by occasion"
      >
        {OCCASION_GROUPS.map((group) => {
          const count =
            group.key === "all"
              ? templates.length
              : templates.filter((t) => group.slugs.includes(t.categorySlug)).length;
          return (
            <button
              key={group.key}
              type="button"
              role="tab"
              aria-selected={activeGroup === group.key}
              className={activeGroup === group.key ? "pill-active" : ""}
              onClick={() => setActiveGroup(group.key)}
            >
              {group.label} ({count})
            </button>
          );
        })}
      </div>

      <div className="template-grid">
        {visible.map((template) => (
          <VideoTemplateCard key={template.id} template={template} />
        ))}
      </div>
    </div>
  );
}
