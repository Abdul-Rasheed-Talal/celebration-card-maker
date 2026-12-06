"use client";

import Link from "next/link";
import CardRenderer from "./CardRenderer";
import type { CardTemplate } from "@/lib/types";

const warmedBackgrounds = new Set<string>();

export default function TemplateCard({ template }: { template: CardTemplate }) {
  const editorPath = `/editor/${template.id}`;
  const detailPath = `/${template.category}/${template.id}`;
  const cardPath = template.isPremium ? detailPath : editorPath;

  const warmEditor = () => {
    if (warmedBackgrounds.has(template.background)) return;

    warmedBackgrounds.add(template.background);
    const image = new window.Image();
    image.decoding = "async";
    image.src = template.background;
  };

  return (
    <article
      className="template-card"
      onMouseEnter={warmEditor}
      onTouchStart={warmEditor}
    >
      <Link
        className="template-preview-link"
        href={cardPath}
        prefetch
        aria-label={`${template.isPremium ? "View" : "Make"} ${template.title}`}
      >
        <CardRenderer template={template} />
      </Link>
      <div className="template-card-copy">
        <h3>
          <Link href={cardPath} prefetch={false}>
            {template.title}
          </Link>
        </h3>
        {template.isPremium ? (
          <span className="premium-label">Premium · coming soon</span>
        ) : (
          <Link
            className="button button-primary"
            href={editorPath}
            prefetch={false}
            aria-label={`Make this card: ${template.title}`}
          >
            Make this card
          </Link>
        )}
      </div>
    </article>
  );
}
