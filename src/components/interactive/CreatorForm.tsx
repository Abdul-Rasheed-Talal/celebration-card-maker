"use client";

import { useMemo, useState, useSyncExternalStore, type CSSProperties } from "react";
import {
  SORRY_LIMITS,
  SORRY_THEME_IDS,
  createSorryIdentifier,
  encodeSorryPayload,
  type SorryPayload,
  type SorryThemeId,
} from "@/lib/interactive-card";
import { SORRY_PRESET_MESSAGES, SORRY_THEMES } from "@/lib/interactive-themes";
import { getSiteUrl } from "@/lib/site";
import PleaButtons from "./PleaButtons";

type PreviewMode = "envelope" | "plea" | "accepted";

function useOrigin(): string {
  return useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => getSiteUrl(),
  );
}

/**
 * Sorry-card creator: single-screen form + interactive 3-stage live phone preview
 * (creators can test the dodging No button right inside the preview!) + Copy /
 * Native Share / WhatsApp share. Zero backend, zero sign-up.
 */
export default function CreatorForm() {
  const [to, setTo] = useState("");
  const [from, setFrom] = useState("");
  const [message, setMessage] = useState(SORRY_PRESET_MESSAGES[0].message);
  const [accept, setAccept] = useState(SORRY_PRESET_MESSAGES[0].accept);
  const [themeId, setThemeId] = useState<SorryThemeId>("cute");
  const [previewMode, setPreviewMode] = useState<PreviewMode>("plea");
  const [previewRunKey, setPreviewRunKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const [generatedId, setGeneratedId] = useState("");
  const [errors, setErrors] = useState<{ to?: string; from?: string; message?: string }>({});

  const origin = useOrigin();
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

  const link = useMemo(
    () =>
      generatedId
        ? `${origin}/sorry/view/?id=${generatedId}&d=${encodeSorryPayload(payload)}`
        : "",
    [generatedId, origin, payload],
  );

  const canShare = generatedId.length > 0;

  function generateLink() {
    const nextErrors: { to?: string; from?: string; message?: string } = {};
    if (!to.trim()) nextErrors.to = "Please enter the receiver's name.";
    if (!from.trim()) nextErrors.from = "Please enter your name.";
    if (!message.trim()) nextErrors.message = "Please write an apology.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setGeneratedId(createSorryIdentifier());
  }

  function updateField(
    field: "to" | "from" | "message",
    value: string,
  ) {
    if (field === "to") setTo(value);
    if (field === "from") setFrom(value);
    if (field === "message") setMessage(value);
    setGeneratedId("");
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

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

  async function nativeShare() {
    if (!canShare) return;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: to.trim() ? `A sorry card for ${to.trim()}` : "A sorry card for you",
          text: `${to.trim() ? `${to.trim()}, ` : ""}I made something for you 💌`,
          url: link,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    await copyLink();
  }

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `${to.trim() ? `${to.trim()}, ` : ""}I made something for you 💌 ${link}`,
  )}`;

  const customNumber = process.env.NEXT_PUBLIC_QUICKCARD_WHATSAPP_NUMBER?.trim().replace(/[^\d]/g, "");
  const customWhatsAppHref = customNumber
    ? `https://wa.me/${customNumber}?text=${encodeURIComponent("Hi QuickCard! I'd like to ask about a custom Sorry Page.")}`
    : `https://wa.me/?text=${encodeURIComponent("Hi QuickCard! I'd like to ask about a custom Sorry Page.")}`;

  return (
    <div className="ic-creator">
      <form className="ic-creator-form" onSubmit={(e) => { e.preventDefault(); generateLink(); }}>
        <div className="ic-field-row">
          <label className="ic-field">
            <span>Their name</span>
            <input
              value={to}
              maxLength={SORRY_LIMITS.name}
              onChange={(e) => updateField("to", e.target.value)}
              placeholder="e.g. Ayesha"
              autoComplete="off"
              aria-invalid={Boolean(errors.to)}
              aria-describedby={errors.to ? "ic-error-to" : undefined}
            />
            {errors.to ? <small id="ic-error-to" className="ic-field-error">{errors.to}</small> : null}
          </label>
          <label className="ic-field">
            <span>Your name</span>
            <input
              value={from}
              maxLength={SORRY_LIMITS.name}
              onChange={(e) => updateField("from", e.target.value)}
              placeholder="e.g. Ali"
              autoComplete="off"
              aria-invalid={Boolean(errors.from)}
              aria-describedby={errors.from ? "ic-error-from" : undefined}
            />
            {errors.from ? <small id="ic-error-from" className="ic-field-error">{errors.from}</small> : null}
          </label>
        </div>

        <div className="ic-field">
          <span id="ic-preset-label">Quick apology presets</span>
          <div className="ic-preset-row" role="group" aria-labelledby="ic-preset-label">
            {SORRY_PRESET_MESSAGES.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className={`ic-preset-btn${message === preset.message ? " ic-preset-active" : ""}`}
                onClick={() => {
                  setMessage(preset.message);
                  setAccept(preset.accept);
                  setGeneratedId("");
                  setErrors((current) => ({ ...current, message: undefined }));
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
            onChange={(e) => updateField("message", e.target.value)}
            placeholder="Say it like you mean it…"
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "ic-error-message" : undefined}
          />
          {errors.message ? <small id="ic-error-message" className="ic-field-error">{errors.message}</small> : null}
        </label>

        <label className="ic-field">
          <span>
            When they forgive you, show{" "}
            <small>
              {accept.length}/{SORRY_LIMITS.accept}
            </small>
          </span>
          <textarea
            value={accept}
            maxLength={SORRY_LIMITS.accept}
            rows={2}
            onChange={(e) => {
              setAccept(e.target.value);
              setGeneratedId("");
            }}
            placeholder="Thank you for forgiving me…"
          />
        </label>

        <div className="ic-field">
          <span id="ic-theme-label">Pick a theme</span>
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
                  onClick={() => {
                    setThemeId(id);
                    setGeneratedId("");
                    setPreviewRunKey((k) => k + 1);
                  }}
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
          <button type="submit" className="button button-primary">
            Generate Sorry Page
          </button>
          <button
            type="button"
            className="button button-secondary"
            onClick={copyLink}
            disabled={!canShare}
          >
            {copied ? "Link Copied ✓" : "Copy Sorry Link"}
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
          <button
            type="button"
            className="button button-ghost"
            onClick={nativeShare}
            disabled={!canShare}
          >
            Share Link ↗
          </button>
          <a
            className={`button button-ghost${canShare ? "" : " ic-btn-disabled"}`}
            href={canShare ? link : undefined}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={!canShare}
          >
            Open Full View
          </a>
          <a
            className="button button-ghost"
            href={customWhatsAppHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            Need a Custom Sorry Page?
          </a>
        </div>
        {!canShare ? (
          <p className="ic-creator-note">Write your apology first — then share the link.</p>
        ) : null}
        <p className="ic-creator-note">
          Your message travels inside the link itself — nothing is uploaded or stored on a server.
        </p>
      </form>

      {/* Interactive 3-Stage Live Phone Preview */}
      <div className="ic-preview" aria-label="Interactive live preview">
        <div className="ic-preview-shell">
          <div className="ic-preview-tabs" role="tablist" aria-label="Preview stage">
            {(
              [
                { id: "envelope", label: "1. Envelope" },
                { id: "plea", label: "2. Try No!" },
                { id: "accepted", label: "3. Forgiven" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={previewMode === tab.id}
                className={previewMode === tab.id ? "ic-ptab-active" : ""}
                onClick={() => {
                  setPreviewMode(tab.id);
                  setPreviewRunKey((k) => k + 1);
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="ic-phone" style={theme.vars as CSSProperties} data-ic-theme={theme.id}>
            <div className="ic-phone-card">
              {previewMode === "envelope" ? (
                <div className="ic-mini-envelope-stage">
                  <p className="ic-eyebrow">{theme.envelopeLabel}</p>
                  <button
                    type="button"
                    className="ic-envelope ic-envelope-mini"
                    onClick={() => setPreviewMode("plea")}
                  >
                    <span className="ic-envelope-flap" aria-hidden="true" />
                    <span className="ic-envelope-seal" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                        <path d={theme.motifPath} />
                      </svg>
                    </span>
                    <span className="ic-envelope-to">
                      {to.trim() ? `For ${to.trim()}` : "For you"}
                    </span>
                    {from.trim() ? <span className="ic-envelope-from">from {from.trim()}</span> : null}
                  </button>
                  <p className="ic-preview-note">Tap envelope to open preview</p>
                </div>
              ) : previewMode === "plea" ? (
                <>
                  <p className="ic-eyebrow">{theme.envelopeLabel}</p>
                  <p className="ic-preview-headline">{theme.pleaHeadline}</p>
                  {to.trim() ? <p className="ic-dear">Dear {to.trim()},</p> : null}
                  <p className="ic-message">{message.trim() || "Your apology will appear here…"}</p>
                  {from.trim() ? <p className="ic-signoff">— {from.trim()}</p> : null}
                  <PleaButtons
                    key={`${theme.id}-${previewRunKey}`}
                    theme={theme}
                    compact
                    onAccept={() => setPreviewMode("accepted")}
                  />
                </>
              ) : (
                <div className="ic-mini-accepted">
                  <span className="ic-celebration-motif ic-motif-mini" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor">
                      <path d={theme.motifPath} />
                    </svg>
                  </span>
                  <p className="ic-preview-headline">{theme.celebrateHeadline}</p>
                  <p className="ic-message">
                    {accept.trim() || "Thank you for forgiving me. It means the world to me."}
                  </p>
                  {from.trim() ? <p className="ic-signoff">— {from.trim()}</p> : null}
                  <button
                    type="button"
                    className="ic-preview-reset"
                    onClick={() => {
                      setPreviewMode("plea");
                      setPreviewRunKey((k) => k + 1);
                    }}
                  >
                    Test No button again ↻
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
