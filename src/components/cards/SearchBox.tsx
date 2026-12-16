"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type SearchItem = {
  id: string;
  title: string;
  category: string;
  occasion: string;
  tags?: string[];
};

type CategoryItem = {
  slug: string;
  name: string;
  event: string;
  count?: number;
};

type VideoSearchItem = {
  id: string;
  title: string;
  occasion: string;
};

export default function SearchBox({
  items,
  categories = [],
  videos = [],
}: {
  items: SearchItem[];
  categories?: CategoryItem[];
  videos?: VideoSearchItem[];
}) {
  const [query, setQuery] = useState("");

  const { matchedCategories, matchedVideos, matchedTemplates } = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return { matchedCategories: [], matchedVideos: [], matchedTemplates: [] };

    const cats = categories
      .filter(
        (c) =>
          c.name.toLowerCase().includes(term) ||
          c.event.toLowerCase().includes(term) ||
          c.slug.includes(term),
      )
      .slice(0, 4);

    const vids = videos
      .filter(
        (v) =>
          v.title.toLowerCase().includes(term) ||
          v.occasion.toLowerCase().includes(term) ||
          term.includes("video") ||
          term.includes("animated"),
      )
      .slice(0, 3);

    const cards = items
      .filter(
        (item) =>
          item.title.toLowerCase().includes(term) ||
          item.occasion.toLowerCase().includes(term) ||
          (item.tags?.some((tag) => tag.toLowerCase().includes(term)) ?? false),
      )
      .slice(0, 5);

    return { matchedCategories: cats, matchedVideos: vids, matchedTemplates: cards };
  }, [items, categories, videos, query]);

  const hasResults =
    matchedCategories.length > 0 || matchedVideos.length > 0 || matchedTemplates.length > 0;

  return (
    <div className="search-wrap">
      <label className="visually-hidden" htmlFor="template-search">
        Search card designs and occasions
      </label>
      <div className="search-input-shell">
        <svg className="search-icon" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.8-3.8" strokeLinecap="round" />
        </svg>
        <input
          id="template-search"
          type="search"
          placeholder="Search birthday, wedding, Eid, thank you, sympathy..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoComplete="off"
        />
        {query ? (
          <button
            type="button"
            className="search-clear"
            aria-label="Clear search"
            onClick={() => setQuery("")}
          >
            ✕
          </button>
        ) : null}
      </div>

      {query.trim() ? (
        <div className="search-results" role="listbox" aria-label="Card search results">
          {hasResults ? (
            <>
              {matchedCategories.length > 0 ? (
                <div className="search-group">
                  <span className="search-group-label">Collections</span>
                  {matchedCategories.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/${cat.slug}`}
                      role="option"
                      aria-selected={false}
                      onClick={() => setQuery("")}
                    >
                      <strong>{cat.name}</strong>
                      <span className="search-meta">{cat.count ?? 20} designs →</span>
                    </Link>
                  ))}
                </div>
              ) : null}

              {matchedVideos.length > 0 ? (
                <div className="search-group">
                  <span className="search-group-label">Animated Video Cards</span>
                  {matchedVideos.map((vid) => (
                    <Link
                      key={vid.id}
                      href={`/video-editor/${vid.id}`}
                      role="option"
                      aria-selected={false}
                      onClick={() => setQuery("")}
                    >
                      <span>▶ {vid.title}</span>
                      <span className="search-meta">Video card</span>
                    </Link>
                  ))}
                </div>
              ) : null}

              {matchedTemplates.length > 0 ? (
                <div className="search-group">
                  <span className="search-group-label">Card Templates</span>
                  {matchedTemplates.map((item) => (
                    <Link
                      key={item.id}
                      href={`/editor/${item.id}`}
                      role="option"
                      aria-selected={false}
                      onClick={() => setQuery("")}
                    >
                      <span>{item.title}</span>
                      <span className="search-meta">Edit free</span>
                    </Link>
                  ))}
                </div>
              ) : null}
            </>
          ) : (
            <p className="search-empty">
              No cards matched “{query}”. Try searching Birthday, Anniversary, Eid, or Thank You.
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
