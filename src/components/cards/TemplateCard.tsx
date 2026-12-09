"use client";

import Link from "next/link";
import { memo } from "react";
import CardRenderer from "./CardRenderer";
import { getOverlayBackgroundSrc } from "@/lib/photo-window";
import { getSamplePreview } from "@/lib/sample-previews";
import type { CardTemplate } from "@/lib/types";

const warmedOverlays = new Set<string>();

function TemplateCard({
  template,
  eager = false,
}: {
  template: CardTemplate;
  eager?: boolean;
}) {
  const editorPath = `/editor/${template.id}`;
  const detailPath = `/${template.category}/${template.id}`;
  const hasPhoto = Boolean(template.photoWindow);
  const isLandscape = template.width > template.height;
  const isSquare = Math.abs(template.width - template.height) < 10;
  const badgeText = !hasPhoto
    ? "Art Print"
    : isLandscape
      ? "16:9 Wide"
      : isSquare
        ? "1:1 Square"
        : "Photo Card";
  const sample = getSamplePreview(template);

  const warmEditor = () => {
    const src = hasPhoto ? getOverlayBackgroundSrc(template.background) : template.background;
    if (warmedOverlays.has(src)) return;
    warmedOverlays.add(src);
    const image = new window.Image();
    image.decoding = "async";
    image.src = src;
  };

  return (
    <article
      className="template-card"
      onMouseEnter={warmEditor}
      onTouchStart={warmEditor}
    >
      <Link
        className="template-preview-link"
        href={template.isPremium ? detailPath : editorPath}
        aria-label={`Personalise ${template.title}`}
      >
        <span className={`card-type-badge ${hasPhoto ? "badge-photo" : "badge-text"}`}>
          {badgeText}
        </span>
        <CardRenderer
          template={template}
          photoSrc={sample.photoSrc || undefined}
          values={sample.values}
          eager={eager}
        />
      </Link>
      <div className="template-card-copy">
        <h3>
          <Link href={detailPath}>
            {template.title}
          </Link>
        </h3>
        <div className="template-card-actions">
          {template.isPremium ? (
            <span className="premium-label">Premium · coming soon</span>
          ) : (
            <>
              <Link
                className="button button-primary template-edit-btn"
                href={editorPath}
                aria-label={`Personalise ${template.title}`}
              >
                <span className="btn-label-desktop">Personalise Free</span>
                <span className="btn-label-mobile">Edit Free</span>
              </Link>
              <Link
                className="template-details-link"
                href={detailPath}
              >
                Details
              </Link>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

export default memo(TemplateCard);
