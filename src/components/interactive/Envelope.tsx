"use client";

import { useState } from "react";
import type { InteractiveTheme } from "@/lib/interactive-themes";

/**
 * Sealed-envelope opening with smooth flap-lift & wax-seal pop animation.
 * The tap also satisfies browser gesture rules for confetti & gentle sound.
 */
export default function Envelope({
  theme,
  to,
  from,
  onOpen,
}: {
  theme: InteractiveTheme;
  to: string;
  from: string;
  onOpen: () => void;
}) {
  const [opening, setOpening] = useState(false);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(onOpen, reduced ? 20 : 340);
  };

  return (
    <div className="ic-envelope-wrap">
      <p className="ic-envelope-label">
        {to ? `Hey ${to}! Someone has something to tell you...` : "Someone has something to tell you..."}
      </p>
      <button
        type="button"
        className={`ic-envelope${opening ? " ic-envelope-opening" : ""}`}
        onClick={handleOpen}
        aria-label={`Open your sorry card${to ? `, for ${to}` : ""}`}
      >
        <span className="ic-envelope-flap" aria-hidden="true" />
        <span className="ic-envelope-letter" aria-hidden="true">
          <span>For {to || "you"}</span>
          <i aria-hidden="true">♥</i>
        </span>
        <span className="ic-envelope-seal" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor">
            <path d={theme.motifPath} />
          </svg>
        </span>
        <span className="ic-envelope-to">{to ? `For ${to}` : "For you"}</span>
        {from ? <span className="ic-envelope-from">from {from}</span> : null}
      </button>
      <p className="ic-envelope-hint">
        {opening ? "Opening your message…" : "Tap the wax seal to open"}
      </p>
    </div>
  );
}
