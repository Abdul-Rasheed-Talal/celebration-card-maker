"use client";

import Link from "next/link";
import type { VideoTemplate } from "@/lib/video-templates";

export default function VideoTemplateCard({ template }: { template: VideoTemplate }) {
  return (
    <article className="video-template-card">
      <Link
        href={`/video-editor/${template.id}`}
        className="video-template-thumb"
        style={{
          background: `linear-gradient(155deg, ${template.bgTop}, ${template.bgBottom})`,
          color: template.textPrimary,
        }}
        aria-label={`Customise animated video card: ${template.title}`}
      >
        <span className="video-play-pill">▶ Animated · Link Share</span>
        <div
          className="video-thumb-inner"
          style={{ borderColor: `${template.accent}66` }}
        >
          <span className="video-thumb-star" style={{ color: template.accent }} aria-hidden="true">
            ✦
          </span>
          <strong className="video-thumb-headline">{template.defaultHeadline}</strong>
          <span className="video-thumb-name" style={{ color: template.accent }}>
            {template.defaultName}
          </span>
          <span className="video-thumb-msg" style={{ color: template.textMuted }}>
            {template.defaultMessage}
          </span>
        </div>
      </Link>
      <div className="template-card-copy">
        <h3>
          <Link href={`/video-editor/${template.id}`}>{template.title}</Link>
        </h3>
        <div className="template-card-actions">
          <Link
            className="button button-primary template-edit-btn"
            href={`/video-editor/${template.id}`}
          >
            Personalise &amp; Share Link
          </Link>
        </div>
      </div>
    </article>
  );
}
