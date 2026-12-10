"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <section className="content-section state-page">
      <p className="eyebrow">Something went wrong</p>
      <h1>We hit an unexpected snag</h1>
      <p className="state-copy">
        Your photos and edits stay safe in your browser. Try reloading this view, or head back to
        the homepage to choose another card.
      </p>
      <div className="state-actions">
        <button type="button" className="button button-primary" onClick={() => reset()}>
          Try Again
        </button>
        <Link className="button button-secondary" href="/">
          Back to Home
        </Link>
      </div>
    </section>
  );
}
