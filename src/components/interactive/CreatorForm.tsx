"use client";

import { useMemo, useState, type CSSProperties } from "react";
import {
  SORRY_LIMITS,
  SORRY_THEME_IDS,
  encodeSorryPayload,
  type SorryPayload,
  type SorryThemeId,
} from "@/lib/interactive-card";
import { SORRY_PRESET_MESSAGES, SORRY_THEMES } from "@/lib/interactive-themes";

/**
 * Sorry-card creator (design §2.4): single-screen form, live phone-frame
 * preview, copy link / WhatsApp share / preview as receiver. No account,
 * no upload — the payload travels inside the link.
 */
export default function CreatorForm() {
  const [to, setTo] = useState("");
  const [from, setFrom] = useState("");
  const [message, setMessage] = useState(SORRY_PRESET_MESSAGES[0].message);
  const [accept, setAccept] = useState(SORRY_PRESET_MESSAGES[0].accept);
  const [themeId, setThemeId] = useState<SorryThemeId>("cute");
  const [copied, setCopied] = useState(false);

  const theme = SORRY_THEMES[themeId];

  const payload: SorryPayload = useMemo(
    () => ({
      v: 1,
      k: "sorry",
      to: to.trim(),
      from: from.trim(),
      m: message.trim(),
      a: accept.trim(),
      t: themeId,
    }),
    [to, from, message, accept, themeId],
  );

  const link = useMemo(() => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/sorry/view/?d=${encodeSorryPayload(payload)}`;
  }, [payload]);

  const canShare = message.trim().length > 0;

  async function copyLink() {
    if (!canShare) return;
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = link;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  }

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `${to.trim() ? `${to.trim()}, ` : ""}I made something for you 💌 ${link}`,
  )}`;

  return (
    <div className="ic-creator">
      <form className="ic-creator-form" onSubmit={(e) => e.preventDefault()}>
        <div className="ic-field-row">
          <label className="ic-field">
            <span>Their name</span>
            <input
              value={to}
              maxLength={SORRY_LIMITS.name}
              onChange={(e) => setTo(e.target.value)}
              placeholder="e.g. Ayesha"
              autoComplete="off"
            />
          </label>
          <label className="ic-field">
            <span>Your name</span>
            <input
              value={from}
              maxLength={SORRY_LIMITS.name}
              onChange={(e) => setFrom(e.target.value)}
              placeholder="e.g. Ali"
              autoComplete="off"
            />
          </label>
        </div>

        <div className="ic-field">
          <span id="ic-preset-label">Start from a message</span>
          <div className="ic-preset-row" role="group" aria-labelledby="ic-preset-label">
            {SORRY_PRESET_MESSAGES.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="ic-preset-btn"
                onClick={() => {
                  setMessage(preset.message);
                  setAccept(preset.accept);
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <label className="ic-field">
          <span>
            Your apology{" "}
            <small>
              {message.length}/{SORRY_LIMITS.message}
            </small>
          </span>
          <textarea
            value={message}
            maxLength={SORRY_LIMITS.message}
            rows={4}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Say it like you mean it…"
          />
        </label>

        <label className="ic-field">
          <span>
            When they accept, show{" "}
            <small>
              {accept.length}/{SORRY_LIMITS.accept}
            </small>
          </span>
          <textarea
            value={accept}
            maxLength={SORRY_LIMITS.accept}
            rows={2}
            onChange={(e) => setAccept(e.target.value)}
            placeholder="Thank you for forgiving me…"
          />
        </label>

        <div className="ic-field">
          <span id="ic-theme-label">Theme</span>
          <div className="ic-theme-row" role="radiogroup" aria-labelledby="ic-theme-label">
            {SORRY_THEME_IDS.map((id) => {
              const t = SORRY_THEMES[id];
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={themeId === id}
                  className={`ic-theme-btn${themeId === id ? " ic-theme-btn-active" : ""}`}
                  style={{ "--ic-swatch": t.vars["--ic-accent"] } as CSSProperties}
                  onClick={() => setThemeId(id)}
                >
                  <span className="ic-theme-swatch" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                      <path d={t.motifPath} />
                    </svg>
                  </span>
                  <span>
                    <strong>{t.name}</strong>
                    <small>{t.tagline}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="ic-share-row">
          <button
            type="button"
            className="button button-primary"
            onClick={copyLink}
            disabled={!canShare}
          >
            {copied ? "Link copied!" : "Copy sorry link"}
          </button>
          <a
            className={`button button-secondary${canShare ? "" : " ic-btn-disabled"}`}
            href={canShare ? whatsappHref : undefined}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={!canShare}
          >
            Send on WhatsApp
          </a>
          <a
            className={`button button-ghost${canShare ? "" : " ic-btn-disabled"}`}
            href={canShare ? link : undefined}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={!canShare}
          >
            Preview as receiver
          </a>
        </div>
        {!canShare ? <p className="ic-creator-note">Write your apology first — then share the link.</p> : null}
        <p className="ic-creator-note">
          Your message travels inside the link itself — anyone with the link can read it. Nothing is
          uploaded or stored.
        </p>
      </form>

      <div className="ic-preview" aria-label="Live preview">
        <div className="ic-phone" style={theme.vars as CSSProperties} data-ic-theme={theme.id}>
          <div className="ic-phone-card">
            <p className="ic-eyebrow">{theme.envelopeLabel}</p>
            <p className="ic-preview-headline">{theme.pleaHeadline}</p>
            {to.trim() ? <p className="ic-dear">Dear {to.trim()},</p> : null}
            <p className="ic-message">{message.trim() || "Your apology will appear here…"}</p>
            {from.trim() ? <p className="ic-signoff">— {from.trim()}</p> : null}
            <div className="ic-preview-buttons" aria-hidden="true">
              <span className="ic-btn ic-btn-yes">{theme.yesLabel}</span>
              <span className="ic-btn ic-btn-no">{theme.noLabels[0]}</span>
            </div>
            <p className="ic-preview-note">Psst — the No button runs away 😉</p>
          </div>
        </div>
      </div>
    </div>
  );
}

