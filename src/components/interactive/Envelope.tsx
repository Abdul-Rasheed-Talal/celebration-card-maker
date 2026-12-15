"use client";

import type { InteractiveTheme } from "@/lib/interactive-themes";

/**
 * Sealed-envelope opening (design §2.5 stage 1). The tap also satisfies
 * browser gesture rules for the confetti that comes later.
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
  return (
    <div className="ic-envelope-wrap">
      <p className="ic-envelope-label">{theme.envelopeLabel}</p>
      <button
        type="button"
        className="ic-envelope"
        onClick={onOpen}
        aria-label={`Open your sorry card${to ? `, for ${to}` : ""}`}
      >
        <span className="ic-envelope-flap" aria-hidden="true" />
        <span className="ic-envelope-seal" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor">
            <path d={theme.motifPath} />
          </svg>
        </span>
        <span className="ic-envelope-to">{to ? `For ${to}` : "For you"}</span>
        {from ? <span className="ic-envelope-from">from {from}</span> : null}
      </button>
      <p className="ic-envelope-hint">Tap to open</p>
    </div>
  );
}
