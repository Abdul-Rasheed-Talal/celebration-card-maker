"use client";

import { useMemo, useState, useSyncExternalStore, type CSSProperties } from "react";
import {
  SORRY_LIMITS,
  createSorryIdentifier,
  encodeSorryPayload,
  type SorryPayload,
  type SorryThemeId,
} from "@/lib/interactive-card";
import { SORRY_THEMES } from "@/lib/interactive-themes";
import { getSiteUrl } from "@/lib/site";

type CreatorStep = "design" | "form" | "ready";

const DESIGN_OPTIONS: { id: SorryThemeId; name: string; description: string }[] = [
  { id: "romantic", name: "Romantic Heart", description: "Pink, rose & glowing hearts" },
  { id: "classic", name: "Love Letter", description: "Cream, petals & elegant romance" },
  { id: "cute", name: "Cute & Playful", description: "Pastels, stars & happy hearts" },
];

function useOrigin(): string {
  return useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => getSiteUrl(),
  );
}

export default function CreatorForm() {
  const [step, setStep] = useState<CreatorStep>("design");
  const [themeId, setThemeId] = useState<SorryThemeId>("romantic");
  const [to, setTo] = useState("");
  const [message, setMessage] = useState("");
  const [generatedId, setGeneratedId] = useState("");
  const [copied, setCopied] = useState(false);
  const [errors, setErrors] = useState<{ to?: string; message?: string }>({});
  const origin = useOrigin();

  const payload: SorryPayload = useMemo(
    () => ({
      v: 1,
      k: "sorry",
      to: to.trim(),
      from: "",
      m: message.trim(),
      a: "Yay! Thank you for forgiving me. It means so much",
      t: themeId,
    }),
    [to, message, themeId],
  );

  const link =
    generatedId && to.trim() && message.trim()
      ? `${origin}/sorry/view/?id=${generatedId}&d=${encodeSorryPayload(payload)}`
      : "";

  const customNumber = process.env.NEXT_PUBLIC_QUICKCARD_WHATSAPP_NUMBER?.trim().replace(/[^\d]/g, "");
  const customWhatsAppHref = customNumber
    ? `https://wa.me/${customNumber}?text=${encodeURIComponent("Hi QuickCard! I'd like to request a custom Sorry Page.")}`
    : `https://wa.me/?text=${encodeURIComponent("Hi QuickCard! I'd like to request a custom Sorry Page.")}`;

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `Hey! Someone has something special to tell you Open this Sorry Page: ${link}`,
  )}`;

  function selectDesign(id: SorryThemeId) {
    setThemeId(id);
  }

  function continueToForm() {
    setStep("form");
  }

  function generateLink() {
    const nextErrors: { to?: string; message?: string } = {};
    if (!to.trim()) nextErrors.to = "Please enter their name.";
    if (!message.trim()) nextErrors.message = "Please write your apology.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setGeneratedId(createSorryIdentifier());
    setStep("ready");
  }

  async function copyLink() {
    if (!link) return;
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
    window.setTimeout(() => setCopied(false), 2200);
  }

  if (step === "ready") {
    return (
      <section className="ic-simple-ready" aria-live="polite">
        <span className="ic-ready-heart" aria-hidden="true">♥</span>
        <h2>Your Sorry Page Is Ready!</h2>
        <label className="ic-link-field">
          <span>Shareable link</span>
          <input value={link} readOnly onFocus={(event) => event.currentTarget.select()} />
        </label>
        {copied ? <p className="ic-copy-success">Link copied successfully ✓</p> : null}
        <div className="ic-ready-actions">
          <button type="button" className="button button-primary" onClick={copyLink}>Copy Link</button>
          <a
            className="button button-secondary"
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            Share on WhatsApp
          </a>
          <button
            type="button"
            className="button button-ghost"
            onClick={() => {
              setGeneratedId("");
              setTo("");
              setMessage("");
              setErrors({});
              setStep("design");
            }}
          >
            Create Another
          </button>
        </div>
      </section>
    );
  }

  if (step === "form") {
    const theme = SORRY_THEMES[themeId];
    return (
      <section className="ic-simple-form">
        <button type="button" className="ic-back-button" onClick={() => setStep("design")}>
          ← Back to designs
        </button>
        <div className="ic-simple-form-grid">
          <div className="ic-simple-preview" style={theme.vars as CSSProperties} data-ic-theme={themeId}>
            <div className={`ic-design-preview ic-preview-${themeId}`}>
              <span className="ic-preview-glow" />
              {themeId === "classic" ? (
                <div className="ic-love-envelope"><span /><b>Dear you</b></div>
              ) : themeId === "romantic" ? (
                <div className="ic-heart-preview">♥</div>
              ) : (
                <div className="ic-cute-heart">♥<i>●</i><i>●</i></div>
              )}
              <span className="ic-preview-petals" aria-hidden="true">♥ ✦ ♥</span>
            </div>
          </div>
          <form
            className="ic-simple-fields"
            onSubmit={(event) => {
              event.preventDefault();
              generateLink();
            }}
          >
            <p className="eyebrow">Personalise your card</p>
            <h2>Write it from the heart</h2>
            <label className="ic-field">
              <span>Receiver&apos;s Name</span>
              <input
                value={to}
                maxLength={SORRY_LIMITS.name}
                onChange={(event) => {
                  setTo(event.target.value);
                  setErrors((current) => ({ ...current, to: undefined }));
                }}
                placeholder="Enter their name"
                autoComplete="off"
                aria-invalid={Boolean(errors.to)}
              />
              {errors.to ? <small className="ic-field-error">{errors.to}</small> : null}
            </label>
            <label className="ic-field">
              <span>
                Your Apology Message <small>{message.length}/{SORRY_LIMITS.message}</small>
              </span>
              <textarea
                value={message}
                maxLength={SORRY_LIMITS.message}
                rows={5}
                onChange={(event) => {
                  setMessage(event.target.value);
                  setErrors((current) => ({ ...current, message: undefined }));
                }}
                placeholder="Write something from your heart..."
                aria-invalid={Boolean(errors.message)}
              />
              {errors.message ? <small className="ic-field-error">{errors.message}</small> : null}
            </label>
            <button type="submit" className="button button-primary ic-generate-button">
              Generate Link
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="ic-simple-chooser" aria-label="Choose a Sorry Page design">
      <div className="ic-chooser-heading">
        <p className="eyebrow">Choose a design</p>
        <h1>Make saying sorry feel special</h1>
      </div>
      <div className="ic-design-grid">
        {DESIGN_OPTIONS.map((design) => {
          const selected = themeId === design.id;
          return (
            <button
              type="button"
              key={design.id}
              className={`ic-design-card ic-design-card-${design.id}${selected ? " ic-design-selected" : ""}`}
              onClick={() => selectDesign(design.id)}
              aria-pressed={selected}
            >
              <span className="ic-design-preview">
                {design.id === "romantic" ? (
                  <>
                    <span className="ic-mini-heart">♥</span>
                    <span className="ic-mini-envelope" />
                  </>
                ) : design.id === "classic" ? (
                  <>
                    <span className="ic-mini-letter" />
                    <span className="ic-mini-rose">❀</span>
                  </>
                ) : (
                  <>
                    <span className="ic-mini-cute">♥</span>
                    <span className="ic-mini-stars">✦ ✦</span>
                  </>
                )}
              </span>
              <span className="ic-design-copy">
                <strong>{design.name}</strong>
                <small>{design.description}</small>
              </span>
              {selected ? <span className="ic-selected-check">✓</span> : null}
            </button>
          );
        })}
        {customNumber ? (
        <a
          className="ic-design-card ic-custom-card"
          href={customWhatsAppHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="ic-design-preview">
            <span className="ic-custom-sparkle">✦</span>
            <span className="ic-custom-envelope" />
          </span>
          <span className="ic-design-copy">
            <strong>Want Something Special?</strong>
            <small>Request a custom design</small>
          </span>
          <span className="ic-custom-button">Request Custom Design</span>
        </a>
        ) : null}
      </div>
      <button type="button" className="button button-primary ic-choose-button" onClick={continueToForm}>
        Continue
      </button>
    </section>
  );
}
