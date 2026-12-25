"use client";

import Image from "next/image";
import Link from "next/link";
import { getSamplePhotosForCategory } from "@/lib/video-reel-types";
import type { VideoTemplate } from "@/lib/video-templates";

export default function VideoTemplateCard({ template }: { template: VideoTemplate }) {
  const samplePhoto = getSamplePhotosForCategory(template.categorySlug)[0];

  return (
    <article className="video-template-card">
      <Link
        href={`/video-editor/${template.id}`}
        className="video-template-thumb"
        style={{
          background: `linear-gradient(155deg, ${template.bgTop}, ${template.bgBottom})`,
          color: template.textPrimary,
        }}
        aria-label={`Customise animated photo reel card: ${template.title}`}
      >
        <span className="video-play-pill">
          <span className="btn-label-desktop">▶ Photo Reel · Music &amp; FX</span>
          <span className="btn-label-mobile">▶ Video Reel</span>
        </span>
        <div
          className="video-thumb-inner"
          style={{ borderColor: `${template.accent}66` }}
        >
          <div
            className="video-thumb-photo-frame"
            style={{ borderColor: template.accent }}
          >
            <Image
              src={samplePhoto}
              alt={`Photo preview for the ${template.title} ${template.occasion} video card template`}
              fill
              sizes="(max-width: 640px) 44vw, 220px"
              style={{ objectFit: "cover" }}
            />
          </div>
          <strong className="video-thumb-headline">{template.defaultHeadline}</strong>
          <span className="video-thumb-name" style={{ color: template.accent }}>
            {template.defaultName}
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
            <span className="btn-label-desktop">Edit Reel &amp; Add Photos</span>
            <span className="btn-label-mobile">Edit Reel</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
