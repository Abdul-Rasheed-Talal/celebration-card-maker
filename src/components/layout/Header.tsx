"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { OCCASION_GROUPS } from "@/lib/site";
import type { NavCategory } from "@/lib/types";

export default function Header({ categories }: { categories: NavCategory[] }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  const groupedSlugs = new Set(OCCASION_GROUPS.flatMap((g) => g.slugs));
  const extraCategories = categories.filter((c) => !groupedSlugs.has(c.slug));
  const navGroups = [
    ...OCCASION_GROUPS.filter((g) => g.key !== "all"),
    ...(extraCategories.length > 0
      ? [{ key: "more" as const, label: "More Occasions", slugs: extraCategories.map((c) => c.slug) }]
      : []),
  ];

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setMobileSheetOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const closeMenus = () => {
    setMenuOpen(false);
    setMobileSheetOpen(false);
  };

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" href="/" aria-label="QuickCards home" onClick={closeMenus}>
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 48 48" width="28" height="28" fill="none" role="img" aria-hidden="true">
                <rect width="48" height="48" rx="10" fill="#0A0A0A" />
                <rect x="8" y="7" width="7" height="34" rx="2" fill="#FAFAF9" />
                <rect x="19" y="7" width="17" height="13" rx="3" fill="#A3E635" />
                <rect x="17" y="24" width="20" height="17" rx="3" fill="#FAFAF9" />
              </svg>
            </span>
            <span>
              quick<span className="brand-accent">cards</span>
            </span>
          </Link>

          <nav className="desktop-nav" aria-label="Primary navigation">
            <div className="mega-dropdown" ref={dropdownRef}>
              <button
                type="button"
                className={`nav-link nav-dropdown-trigger ${menuOpen ? "nav-active" : ""}`}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((open) => !open)}
              >
                All Occasions
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="m4 6 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              {menuOpen ? (
                <div className="mega-menu" role="region" aria-label="Browse all card occasions">
                  <div className="mega-menu-grid">
                    {navGroups.map((group) => (
                      <div key={group.key} className="mega-col">
                        <p className="mega-col-title">{group.label}</p>
                        <ul>
                          {group.slugs.map((slug) => {
                            const cat = bySlug.get(slug);
                            if (!cat) return null;
                            return (
                              <li key={slug}>
                                <Link
                                  href={`/${cat.slug}`}
                                  className={pathname === `/${cat.slug}` ? "mega-link-active" : ""}
                                  onClick={closeMenus}
                                >
                                  {cat.name}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <Link
              href="/invitations"
              className={`nav-link ${pathname.startsWith("/invitations") || pathname.endsWith("-invitations") ? "nav-active" : ""}`}
              onClick={closeMenus}
            >
              Invitations
            </Link>

            <Link
              href="/ad-banner-maker"
              className={`nav-link ${pathname.startsWith("/ad-banner-maker") ? "nav-active" : ""}`}
              onClick={closeMenus}
            >
              Ad Banners
            </Link>

            <Link
              href="/videos"
              className={`nav-link ${pathname.startsWith("/video") || pathname.startsWith("/watch") ? "nav-active" : ""}`}
              onClick={closeMenus}
            >
              Video Cards
            </Link>

            <Link
              href="/sorry"
              className={`nav-link ${pathname.startsWith("/sorry") ? "nav-active" : ""}`}
              onClick={closeMenus}
            >
              Sorry Card
            </Link>

            <Link
              href="/guides"
              className={`nav-link ${pathname.startsWith("/guides") ? "nav-active" : ""}`}
              onClick={closeMenus}
            >
              Guides
            </Link>
          </nav>

          <div className="header-actions">
            <Link className="button button-primary header-cta" href="/editor/birthday-ornate-floral-frame-01" onClick={closeMenus}>
              Create Card
            </Link>
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Browse all occasions"
              aria-expanded={mobileSheetOpen}
              onClick={() => setMobileSheetOpen((open) => !open)}
            >
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                {mobileSheetOpen ? (
                  <path d="M6 6 18 18M18 6 6 18" />
                ) : (
                  <path d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Height Occasions Drawer */}
      {mobileSheetOpen ? (
        <div
          className="mobile-sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Browse card occasions"
          onClick={closeMenus}
        >
          <div className="mobile-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-sheet-header">
              <strong>Choose an Occasion</strong>
              <button type="button" className="mobile-sheet-close" onClick={closeMenus} aria-label="Close menu">
                ✕
              </button>
            </div>
            <div className="mobile-sheet-body">
              {navGroups.map((group) => (
                <div key={group.key} className="mobile-sheet-group">
                  <p className="mobile-sheet-group-title">{group.label}</p>
                  <div className="mobile-sheet-pills">
                    {group.slugs.map((slug) => {
                      const cat = bySlug.get(slug);
                      if (!cat) return null;
                      return (
                        <Link key={slug} href={`/${cat.slug}`} onClick={closeMenus}>
                          {cat.event}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
              <div className="mobile-sheet-group">
                <p className="mobile-sheet-group-title">Featured Tools &amp; Resources</p>
                <div className="mobile-sheet-pills">
                  <Link href="/invitations" onClick={closeMenus}>All Invitation Cards</Link>
                  <Link href="/ad-banner-maker" onClick={closeMenus}>Ad &amp; Product Banners</Link>
                  <Link href="/videos" onClick={closeMenus}>Video Cards</Link>
                  <Link href="/sorry" onClick={closeMenus}>Animated Sorry Card</Link>
                  <Link href="/guides" onClick={closeMenus}>Wording Guides</Link>
                  <Link href="/about" onClick={closeMenus}>About</Link>
                  <Link href="/contact" onClick={closeMenus}>Contact</Link>
                  <Link href="/privacy-policy" onClick={closeMenus}>Privacy</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
