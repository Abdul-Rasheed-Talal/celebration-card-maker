"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import type { SorryPayload } from "@/lib/interactive-card";
import { SORRY_THEMES } from "@/lib/interactive-themes";
import Envelope from "./Envelope";
import PleaButtons from "./PleaButtons";
import Celebration from "./Celebration";

/**
 * Receiver shell for interactive sorry cards:
 * envelope (animated wax seal + flap) -> plea (dodging No + mood face) -> celebration (confetti).
 */
export default function SorryExperience({ payload }: { payload: SorryPayload }) {
  const theme = SORRY_THEMES[payload.t] ?? SORRY_THEMES.classic;
  const [stage, setStage] = useState<"envelope" | "plea" | "accepted">("envelope");
  const [runKey, setRunKey] = useState(0);

  const handleReplay = () => {
    setRunKey((k) => k + 1);
    setStage("envelope");
  };

  return (
    <div
      className="ic-shell"
      style={theme.vars as CSSProperties}
      data-ic-theme={theme.id}
    >
      <div className="ic-motif-field" aria-hidden="true">
        {Array.from({ length: 12 }).map((_, i) => (
          <svg
            key={i}
            className={`ic-motif ic-motif-${i % 4}`}
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d={theme.motifPath} />
          </svg>
        ))}
      </div>
      <div className="ic-card" key={`${stage}-${runKey}`}>
        {stage === "envelope" ? (
          <Envelope
            theme={theme}
            to={payload.to}
            from={payload.from}
            onOpen={() => setStage("plea")}
          />
        ) : stage === "plea" ? (
          <div className="ic-plea-card">
            <p className="ic-eyebrow">{theme.envelopeLabel}</p>
            <h1>{theme.pleaHeadline}</h1>
            {payload.to ? <p className="ic-dear">Dear {payload.to},</p> : null}
            <p className="ic-message">{payload.m}</p>
            {payload.from ? <p className="ic-signoff">— {payload.from}</p> : null}
            <div className="ic-heart" aria-label="Beating heart">♥</div>
            <div className="ic-sorry-meter" aria-label="How sorry the sender is">
              <div className="ic-sorry-meter-label">
                <span>Sorry meter</span>
                <strong>100%</strong>
              </div>
              <div className="ic-sorry-meter-track">
                <span />
              </div>
              <p>100% Truly Sorry!</p>
            </div>
            <PleaButtons theme={theme} onAccept={() => setStage("accepted")} />
          </div>
        ) : (
          <Celebration theme={theme} payload={payload} onReplay={handleReplay} />
        )}
      </div>
      <p className="ic-powered">
        Made free with <Link href="/sorry/">QuickCard Sorry Cards</Link>
      </p>
    </div>
  );
}
