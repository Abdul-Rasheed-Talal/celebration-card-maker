"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type SearchItem = {
  id: string;
  title: string;
  category: string;
};

export default function SearchBox({ items }: { items: SearchItem[] }) {
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    return term
      ? items.filter((item) => item.title.toLowerCase().includes(term)).slice(0, 6)
      : [];
  }, [items, query]);

  return (
    <div className="search-wrap">
      <label className="visually-hidden" htmlFor="template-search">
        Search card designs
      </label>
      <input
        id="template-search"
        type="search"
        placeholder="Search cards for an occasion..."
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        autoComplete="off"
      />
      {query.trim() ? (
        <div className="search-results" role="listbox" aria-label="Card search results">
          {results.length ? (
            results.map((item) => (
              <Link
                key={item.id}
                href={`/${item.category}/${item.id}`}
                role="option"
                onClick={() => setQuery("")}
              >
                {item.title}
              </Link>
            ))
          ) : (
            <p>No matching card designs yet.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
