"use client";

import { useState } from "react";

export default function ShareButtons({
  title,
  category,
  id,
  origin,
}: {
  title: string;
  category: string;
  id: string;
  origin: string;
}) {
  const [copied, setCopied] = useState(false);
  const url = `${origin}/${category}/${id}`;
  const text = `Make a free personalised card with QuickCard: ${title}`;
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(text);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="share-actions" aria-label="Share template link">
      <p className="share-heading">Share this template with friends</p>
      <div className="share-pill-row">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp
        </a>
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Facebook
        </a>
        <a
          href={`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          X
        </a>
        <button type="button" onClick={copyLink}>
          {copied ? "Link copied" : "Copy link"}
        </button>
      </div>
    </section>
  );
}
