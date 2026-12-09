"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { OCCASION_GROUPS } from "@/lib/site";
import type { NavCategory } from "@/lib/types";

export default function MobileBottomNav({ categories }: { categories: NavCategory[] }) {
  const pathname = usePathname();
  const [occasionsOpen, setOccasionsOpen] = useState(false);

  // Keep editor & video viewer viewports completely uncluttered on mobile
  if (pathname.startsWith("/editor/") || pathname.startsWith("/video-editor/") || pathname.startsWith("/watch")) {
    return null;
  }

  const bySlug = new Map(categories.map((c) => [c.slug, c]));

  return (
    <>
      {occasionsOpen ? (
        <div
          className="mobile-sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="All card occasions"
          onClick={() => setOccasionsOpen(false)}
        >
          <div className="mobile-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-sheet-handle" aria-hidden="true" />
            <div className="mobile-sheet-header">
              <strong>All Occasions &amp; Invitations</strong>
              <button
                type="button"
                className="mobile-sheet-close"
                onClick={() => setOccasionsOpen(false)}
                aria-label="Close occasions"
              >
                ✕
              </button>
            </div>
            <div className="mobile-sheet-body">
              {OCCASION_GROUPS.filter((g) => g.key !== "all").map((group) => (
                <div key={group.key} className="mobile-sheet-group">
                  <p className="mobile-sheet-group-title">{group.label}</p>
                  <div className="mobile-sheet-pills">
                    {group.slugs.map((slug) => {
                      const cat = bySlug.get(slug);
                      if (!cat) return null;
                      return (
                        <Link
                          key={slug}
                          href={`/${cat.slug}`}
                          onClick={() => setOccasionsOpen(false)}
                        >
                          {cat.event}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
        <Link href="/" className={pathname === "/" ? "mbn-active" : ""}>
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
            <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5Z" strokeLinejoin="round" />
          </svg>
          <span>Home</span>
        </Link>

        <Link href="/invitations" className={pathname.startsWith("/invitations") || pathname.endsWith("-invitations") ? "mbn-active" : ""}>
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2.2" />
            <path d="M3.5 6.5 12 13l8.5-6.5" strokeLinejoin="round" />
          </svg>
          <span>Invites</span>
        </Link>

        <button
          type="button"
          className={occasionsOpen ? "mbn-active" : ""}
          onClick={() => setOccasionsOpen((open) => !open)}
        >
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
            <rect x="3" y="3" width="7.5" height="7.5" rx="1.8" />
            <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8" />
            <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8" />
            <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.8" />
          </svg>
          <span>Occasions</span>
        </button>

        <Link
          href="/videos"
          className={pathname.startsWith("/videos") ? "mbn-active" : "mbn-create"}
        >
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2.5" />
            <polygon points="10,9 16,12 10,15" fill="currentColor" stroke="none" />
          </svg>
          <span>Videos</span>
        </Link>
      </nav>
    </>
  );
}
