"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import CardRenderer from "@/components/cards/CardRenderer";
import { processUploadedPhoto } from "@/lib/image-processing";
import { getMessageIdeas } from "@/lib/message-ideas";
import DownloadButtons from "./DownloadButtons";
import ShareButtons from "./ShareButtons";
import type {
  CardFontStyle,
  CardLayerKey,
  CardTemplate,
  CardTextKey,
  LayerPosition,
  PhotoTransform,
} from "@/lib/types";

type DragMode = "move" | "resize" | "pan";
type EditorTab = "text" | "photo" | "style" | "ideas" | "save";

type DragState = {
  pointerId: number;
  layer: CardLayerKey;
  mode: DragMode;
  startX: number;
  startY: number;
  cardWidth: number;
  cardHeight: number;
  initialPosition: LayerPosition;
  initialPhotoTransform: PhotoTransform;
  initialFontSize: number;
};

type PointerPoint = { x: number; y: number };

type PinchState = {
  pointerIds: [number, number];
  startDistance: number;
  startScale: number;
};

const DEFAULT_PHOTO_TRANSFORM: PhotoTransform = {
  x: 0,
  y: 0,
  scale: 1,
  rotate: 0,
  fit: "cover",
  focalY: 32,
};

const COLOR_SWATCHES = [
  { label: "Warm Ivory", value: "#FFF8EC" },
  { label: "Champagne Gold", value: "#F4D484" },
  { label: "Pure White", value: "#FFFFFF" },
  { label: "Deep Ink", value: "#162420" },
  { label: "Forest Teal", value: "#0F6B62" },
  { label: "Burgundy Rose", value: "#781E34" },
  { label: "Antique Brass", value: "#A67C32" },
  { label: "Slate Charcoal", value: "#475551" },
];

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const clampPhotoTransform = (transform: PhotoTransform): PhotoTransform => {
  const scale = clamp(transform.scale, 1, 3);
  const maxOffset = Math.max(12, (scale - 1) * 50 + 12);
  return {
    ...transform,
    scale,
    x: clamp(transform.x, -maxOffset, maxOffset),
    y: clamp(transform.y, -maxOffset, maxOffset),
  };
};

const distanceBetween = (first: PointerPoint, second: PointerPoint) =>
  Math.hypot(second.x - first.x, second.y - first.y);

export default function EditorForm({ template }: { template: CardTemplate }) {
  const hasPhotoSlot = Boolean(template.photoWindow);
  const isInvitation =
    Boolean(template.isInvitation) ||
    template.texts.some((t) => t.key === "venue" || t.key === "rsvp");
  const hasVenueField = template.texts.some((t) => t.key === "venue");
  const hasRsvpField = template.texts.some((t) => t.key === "rsvp");
  const availableTextKeys = template.texts.map((t) => t.key);
  const [activeTab, setActiveTab] = useState<EditorTab>(hasPhotoSlot ? "photo" : "text");
  const [values, setValues] = useState<Partial<Record<CardTextKey, string>>>(() =>
    Object.fromEntries(template.texts.map((text) => [text.key, text.default])),
  );
  const [positions, setPositions] = useState<Partial<Record<CardLayerKey, LayerPosition>>>({});
  const [photoTransform, setPhotoTransform] = useState<PhotoTransform>(DEFAULT_PHOTO_TRANSFORM);
  const [textSizes, setTextSizes] = useState<Partial<Record<CardTextKey, number>>>(() =>
    Object.fromEntries(template.texts.map((text) => [text.key, text.size])),
  );
  const [textColors, setTextColors] = useState<Partial<Record<CardTextKey, string>>>({});
  const [fontStyle, setFontStyle] = useState<CardFontStyle>("classic");
  const [activeLayer, setActiveLayer] = useState<CardLayerKey>("name");
  const [photoSrc, setPhotoSrc] = useState<string>();
  const [photoBusy, setPhotoBusy] = useState(false);
  const [error, setError] = useState("");
  const [shareOrigin, setShareOrigin] = useState("");
  const cardRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const photoPointersRef = useRef(new Map<number, PointerPoint>());
  const pinchRef = useRef<PinchState | null>(null);

  const ideas = getMessageIdeas(template.category);

  const updateValue = (key: CardTextKey, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const switchTab = (tab: EditorTab) => {
    setActiveTab(tab);
    if (panelRef.current) {
      panelRef.current.scrollTop = 0;
    }
  };

  const handlePhoto = async (file?: File) => {
    setError("");
    if (!file) return;
    setPhotoBusy(true);
    try {
      const result = await processUploadedPhoto(file);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setPhotoSrc(result.dataUrl);
      setPhotoTransform(DEFAULT_PHOTO_TRANSFORM);
      setActiveLayer("photo");
      switchTab("photo");
    } finally {
      setPhotoBusy(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleResetLayout = () => {
    setPositions({});
    setTextSizes(Object.fromEntries(template.texts.map((text) => [text.key, text.size])));
    setTextColors({});
    setFontStyle("classic");
    if (photoSrc) {
      setPhotoTransform(DEFAULT_PHOTO_TRANSFORM);
    }
    setError("");
  };

  const handleLayerPointerDown = (
    event: ReactPointerEvent<HTMLElement>,
    layer: CardLayerKey,
    mode: DragMode,
  ) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setActiveLayer(layer);
    if (layer === "photo") {
      setActiveTab("photo");
    } else if (activeTab === "save" || activeTab === "ideas") {
      setActiveTab("text");
    }

    if (layer === "photo" && event.pointerType === "touch") {
      photoPointersRef.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });
      const activePointers = Array.from(photoPointersRef.current.entries()).slice(0, 2);
      if (activePointers.length === 2) {
        const [firstId, first] = activePointers[0];
        const [secondId, second] = activePointers[1];
        pinchRef.current = {
          pointerIds: [firstId, secondId],
          startDistance: distanceBetween(first, second),
          startScale: photoTransform.scale,
        };
        dragRef.current = null;
        return;
      }
    }

    dragRef.current = {
      pointerId: event.pointerId,
      layer,
      mode: layer === "photo" ? "pan" : mode,
      startX: event.clientX,
      startY: event.clientY,
      cardWidth: rect.width,
      cardHeight: rect.height,
      initialPosition:
        positions[layer] ??
        (layer === "photo"
          ? { x: 0, y: 0 }
          : {
              x: template.texts.find((text) => text.key === layer)?.x ?? 50,
              y: template.texts.find((text) => text.key === layer)?.y ?? 50,
            }),
      initialPhotoTransform: photoTransform,
      initialFontSize:
        layer === "photo"
          ? 34
          : textSizes[layer] ??
            template.texts.find((text) => text.key === layer)?.size ??
            34,
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const pinch = pinchRef.current;
    if (pinch?.pointerIds.includes(event.pointerId)) {
      photoPointersRef.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });
      const first = photoPointersRef.current.get(pinch.pointerIds[0]);
      const second = photoPointersRef.current.get(pinch.pointerIds[1]);
      if (first && second && pinch.startDistance > 0) {
        const scale = clamp(
          pinch.startScale * (distanceBetween(first, second) / pinch.startDistance),
          1,
          3,
        );
        setPhotoTransform((current) => clampPhotoTransform({ ...current, scale }));
      }
      return;
    }

    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;
    if (drag.mode === "move") {
      const nextPosition = {
        x: clamp(drag.initialPosition.x + (deltaX / drag.cardWidth) * 100, 4, 96),
        y: clamp(drag.initialPosition.y + (deltaY / drag.cardHeight) * 100, 2, 95),
      };
      setPositions((current) => ({ ...current, [drag.layer]: nextPosition }));
      return;
    }

    if (drag.mode === "pan") {
      const winW = template.photoWindow
        ? (template.photoWindow.width / 100) * drag.cardWidth
        : drag.cardWidth;
      const winH = template.photoWindow
        ? (template.photoWindow.height / 100) * drag.cardHeight
        : drag.cardHeight;
      setPhotoTransform(
        clampPhotoTransform({
          ...drag.initialPhotoTransform,
          x: drag.initialPhotoTransform.x + (deltaX / winW) * 100,
          y: drag.initialPhotoTransform.y + (deltaY / winH) * 100,
        }),
      );
      return;
    }

    const size = clamp(drag.initialFontSize + (deltaX / drag.cardWidth) * 900, 14, 88);
    setTextSizes((current) => ({ ...current, [drag.layer]: Math.round(size) }));
  };

  const finishPointerInteraction = (event: ReactPointerEvent<HTMLDivElement>) => {
    photoPointersRef.current.delete(event.pointerId);
    if (pinchRef.current?.pointerIds.includes(event.pointerId)) pinchRef.current = null;
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null;
  };

  const activeTextKey: CardTextKey = activeLayer === "photo" ? "name" : activeLayer;
  const activeTextColor =
    textColors[activeTextKey] ??
    template.texts.find((t) => t.key === activeTextKey)?.color ??
    "#162420";

  const exportState = {
    template,
    values,
    positions,
    photoSrc,
    photoTransform,
    textSizes,
    textColors,
    fontStyle,
  };

  return (
    <div className="editor-shell">
      {/* Hidden shared file input so tapping the canvas OR button opens photo picker */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="visually-hidden"
        aria-label="Upload a photo for your card"
        onChange={(event) => handlePhoto(event.target.files?.[0])}
      />

      {/* Compact Studio Bar: Back + Title + Reset + Instant Mobile Save Trigger */}
      <div className="editor-topbar">
        <Link className="editor-back-link" href={`/${template.category}`}>
          ← {template.occasion}
        </Link>
        <h1 className="editor-topbar-title">{template.title}</h1>
        <div className="editor-topbar-actions">
          <button
            type="button"
            className="editor-top-reset"
            onClick={handleResetLayout}
            title="Reset positions, sizes, and style"
          >
            Reset
          </button>
          <button
            type="button"
            className="editor-top-save"
            onClick={() => switchTab("save")}
          >
            Save ↓
          </button>
        </div>
      </div>

      <div className="editor-studio">
        {/* Live Preview Column (Always visible at top on mobile, sticky left on desktop) */}
        <div className="editor-preview-col">
          <div className="editor-stage">
            <div
              ref={cardRef}
              className={`export-card ${
                template.width > template.height
                  ? "export-card-landscape"
                  : Math.abs(template.width - template.height) < 10
                    ? "export-card-square"
                    : "export-card-portrait"
              }`}
              onPointerMove={handlePointerMove}
              onPointerUp={finishPointerInteraction}
              onPointerCancel={finishPointerInteraction}
            >
              <CardRenderer
                template={template}
                values={values}
                photoSrc={photoSrc}
                editable
                activeLayer={activeLayer}
                positions={positions}
                photoTransform={photoTransform}
                textSizes={textSizes}
                textColors={textColors}
                fontStyle={fontStyle}
                onLayerPointerDown={handleLayerPointerDown}
                onEmptyPhotoClick={() => fileInputRef.current?.click()}
                eager
              />
            </div>
            <div className="editor-stage-bar">
              <span className="stage-hint">
                {photoSrc && activeLayer === "photo"
                  ? "Drag photo to pan · Pinch to zoom"
                  : "Tap or drag text on card to reposition"}
              </span>
              <button type="button" className="stage-reset-btn" onClick={handleResetLayout}>
                Reset layout
              </button>
            </div>
          </div>

          {error ? (
            <p className="form-error" role="alert" aria-live="assertive">
              {error}
            </p>
          ) : null}

          {/* Desktop Download Controls (Hidden on mobile where Save lives in instant bottom tab!) */}
          <div className="desktop-download-area">
            <DownloadButtons
              exportState={exportState}
              onError={setError}
              onDownloaded={() => setShareOrigin(window.location.origin)}
            />
            <p className="privacy-note">
              100% private · Your text and photo stay on your device and are never uploaded.
            </p>
            {shareOrigin ? (
              <ShareButtons
                title={template.title}
                category={template.category}
                id={template.id}
                origin={shareOrigin}
              />
            ) : null}
          </div>
        </div>

        {/* Native Bottom Editing Sheet on Mobile / Right Inspector on Desktop */}
        <div className="editor-inspector">
          <div className="editor-tabs" role="tablist" aria-label="Card editing tools">
            {hasPhotoSlot ? (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "photo"}
                className={activeTab === "photo" ? "tab-active" : ""}
                onClick={() => switchTab("photo")}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2.5" />
                  <circle cx="9" cy="10" r="1.5" />
                  <path d="m21 15-5-5-6 6-3-3-4 4" />
                </svg>
                <span>Photo</span>
              </button>
            ) : null}
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "text"}
              className={activeTab === "text" ? "tab-active" : ""}
              onClick={() => switchTab("text")}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <path d="M4 7V5h16v2M12 5v14M9 19h6" />
              </svg>
              <span>Text</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "style"}
              className={activeTab === "style" ? "tab-active" : ""}
              onClick={() => switchTab("style")}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <circle cx="9.5" cy="10" r="1.2" fill="currentColor" />
                <circle cx="14.5" cy="10" r="1.2" fill="currentColor" />
                <circle cx="12" cy="15" r="1.2" fill="currentColor" />
              </svg>
              <span>Style</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "ideas"}
              className={activeTab === "ideas" ? "tab-active" : ""}
              onClick={() => switchTab("ideas")}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.6.6 1 1.4 1 2.2V16h6v-.3c0-.8.4-1.6 1-2.2A6 6 0 0 0 12 3Z" />
              </svg>
              <span>Wishes</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "save"}
              className={`tab-save-mobile ${activeTab === "save" ? "tab-active" : ""}`}
              onClick={() => switchTab("save")}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Save</span>
            </button>
          </div>

          <div ref={panelRef} className="editor-panel-scroll">
            <form className="editor-panel" onSubmit={(event) => event.preventDefault()}>
              {/* PHOTO TAB */}
              {activeTab === "photo" && hasPhotoSlot ? (
                <div className="panel-stack" role="tabpanel">
                  <div className="photo-upload-card">
                    <button
                      type="button"
                      className="button button-primary photo-pick-btn"
                      disabled={photoBusy}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {photoBusy
                        ? "Optimising photo..."
                        : photoSrc
                          ? "Change Photo"
                          : "Add Photo from Gallery"}
                    </button>
                    {photoSrc ? (
                      <button
                        type="button"
                        className="button button-secondary"
                        onClick={() => {
                          setPhotoSrc(undefined);
                          setPhotoTransform(DEFAULT_PHOTO_TRANSFORM);
                        }}
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>

                  {photoSrc ? (
                    <>
                      <div className="control-group">
                        <span className="control-label">Photo fit</span>
                        <div className="segmented-control">
                          <button
                            type="button"
                            className={(photoTransform.fit ?? "cover") === "cover" ? "seg-active" : ""}
                            onClick={() =>
                              setPhotoTransform((current) => ({ ...current, fit: "cover", x: 0, y: 0 }))
                            }
                          >
                            Fill Frame
                          </button>
                          <button
                            type="button"
                            className={photoTransform.fit === "contain" ? "seg-active" : ""}
                            onClick={() =>
                              setPhotoTransform((current) => ({
                                ...current,
                                fit: "contain",
                                x: 0,
                                y: 0,
                                scale: 1,
                              }))
                            }
                          >
                            Fit Whole Photo
                          </button>
                        </div>
                      </div>

                      <div className="control-group">
                        <span className="control-label">Portrait focus</span>
                        <div className="segmented-control segmented-3">
                          {[
                            { label: "Face / Top", y: 18 },
                            { label: "Center", y: 50 },
                            { label: "Lower", y: 82 },
                          ].map((preset) => (
                            <button
                              key={preset.label}
                              type="button"
                              className={(photoTransform.focalY ?? 32) === preset.y ? "seg-active" : ""}
                              onClick={() =>
                                setPhotoTransform((current) => ({ ...current, focalY: preset.y, y: 0 }))
                              }
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="control-group">
                        <div className="control-row-between">
                          <span className="control-label">Zoom</span>
                          <output className="control-value">{Math.round(photoTransform.scale * 100)}%</output>
                        </div>
                        <div className="zoom-slider-row">
                          <button
                            type="button"
                            className="icon-square-btn"
                            aria-label="Zoom out"
                            disabled={photoTransform.scale <= 1}
                            onClick={() =>
                              setPhotoTransform((c) => clampPhotoTransform({ ...c, scale: c.scale - 0.15 }))
                            }
                          >
                            −
                          </button>
                          <input
                            type="range"
                            min="1"
                            max="3"
                            step="0.05"
                            aria-label="Photo zoom level"
                            value={photoTransform.scale}
                            onChange={(e) =>
                              setPhotoTransform((c) =>
                                clampPhotoTransform({ ...c, scale: Number(e.target.value) }),
                              )
                            }
                          />
                          <button
                            type="button"
                            className="icon-square-btn"
                            aria-label="Zoom in"
                            disabled={photoTransform.scale >= 3}
                            onClick={() =>
                              setPhotoTransform((c) => clampPhotoTransform({ ...c, scale: c.scale + 0.15 }))
                            }
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="photo-quick-actions">
                        <button
                          type="button"
                          className="button button-secondary"
                          onClick={() =>
                            setPhotoTransform((c) => ({ ...c, rotate: ((c.rotate ?? 0) + 90) % 360 }))
                          }
                        >
                          Rotate 90°
                        </button>
                        <button
                          type="button"
                          className="button button-secondary"
                          onClick={() => setPhotoTransform(DEFAULT_PHOTO_TRANSFORM)}
                        >
                          Center Photo
                        </button>
                      </div>
                    </>
                  ) : (
                    <p className="panel-helper">
                      Tap above (or tap the frame on the card) to choose a photo from your device. Photos stay 100% private in your browser.
                    </p>
                  )}
                </div>
              ) : null}

              {/* TEXT TAB */}
              {activeTab === "text" ? (
                <div className="panel-stack" role="tabpanel">
                  <div className="text-pair-grid">
                    <label className="field-label">
                      <span className="field-header">
                        <span>{isInvitation ? "Event Title" : "Headline"}</span>
                        <span className="char-count">{(values.title ?? "").length}/46</span>
                      </span>
                      <input
                        type="text"
                        maxLength={46}
                        placeholder={isInvitation ? "e.g. You're Invited to the Mehndi" : "e.g. Happy Birthday"}
                        value={values.title ?? ""}
                        onFocus={() => setActiveLayer("title")}
                        onChange={(event) => updateValue("title", event.target.value)}
                      />
                    </label>

                    <label className="field-label">
                      <span className="field-header">
                        <span>{isInvitation ? "Couple / Honoree Name" : "Name"}</span>
                        <span className="char-count">{(values.name ?? "").length}/54</span>
                      </span>
                      <input
                        type="text"
                        maxLength={54}
                        placeholder={isInvitation ? "e.g. Aisha & Bilal" : "e.g. Sarah & James"}
                        value={values.name ?? ""}
                        onFocus={() => setActiveLayer("name")}
                        onChange={(event) => updateValue("name", event.target.value)}
                      />
                    </label>
                  </div>

                  <label className="field-label">
                    <span className="field-header">
                      <span>{isInvitation ? "Invitation Wording" : "Personal Message"}</span>
                      <span className="char-count">{(values.message ?? "").length}/180</span>
                    </span>
                    <textarea
                      rows={3}
                      maxLength={180}
                      placeholder={
                        isInvitation
                          ? "Together with our families, we joyfully invite you to celebrate..."
                          : "Write your heartfelt message..."
                      }
                      value={values.message ?? ""}
                      onFocus={() => setActiveLayer("message")}
                      onChange={(event) => updateValue("message", event.target.value)}
                    />
                  </label>

                  <label className="field-label">
                    <span className="field-header">
                      <span>{isInvitation ? "Date & Time" : "Date or From (optional)"}</span>
                      <span className="char-count">{(values.date ?? "").length}/52</span>
                    </span>
                    <input
                      type="text"
                      maxLength={52}
                      placeholder={
                        isInvitation
                          ? "e.g. Saturday, 18 May 2026 · 7:30 PM Onwards"
                          : "e.g. With love, Maya"
                      }
                      value={values.date ?? ""}
                      onFocus={() => setActiveLayer("date")}
                      onChange={(event) => updateValue("date", event.target.value)}
                    />
                  </label>

                  {hasVenueField ? (
                    <label className="field-label">
                      <span className="field-header">
                        <span>Venue / Address</span>
                        <span className="char-count">{(values.venue ?? "").length}/68</span>
                      </span>
                      <input
                        type="text"
                        maxLength={68}
                        placeholder="e.g. Royal Palm Marquee, Main Blvd"
                        value={values.venue ?? ""}
                        onFocus={() => setActiveLayer("venue")}
                        onChange={(event) => updateValue("venue", event.target.value)}
                      />
                    </label>
                  ) : null}

                  {hasRsvpField ? (
                    <label className="field-label">
                      <span className="field-header">
                        <span>RSVP / Dress Code</span>
                        <span className="char-count">{(values.rsvp ?? "").length}/60</span>
                      </span>
                      <input
                        type="text"
                        maxLength={60}
                        placeholder="e.g. RSVP: +92 300 1234567 · Festive Attire"
                        value={values.rsvp ?? ""}
                        onFocus={() => setActiveLayer("rsvp")}
                        onChange={(event) => updateValue("rsvp", event.target.value)}
                      />
                    </label>
                  ) : null}
                </div>
              ) : null}

              {/* STYLE TAB */}
              {activeTab === "style" ? (
                <div className="panel-stack" role="tabpanel">
                  <div className="control-group">
                    <span className="control-label">Font style</span>
                    <div className="segmented-control segmented-3">
                      {(
                        [
                          { id: "classic", label: "Classic Serif" },
                          { id: "script", label: "Script" },
                          { id: "modern", label: "Modern Sans" },
                        ] as const
                      ).map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          className={fontStyle === option.id ? "seg-active" : ""}
                          onClick={() => setFontStyle(option.id)}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="control-group">
                    <span className="control-label">Adjust text layer</span>
                    <div className="reel-chip-grid">
                      {availableTextKeys.map((key) => (
                        <button
                          key={key}
                          type="button"
                          className={activeTextKey === key ? "chip-active" : ""}
                          onClick={() => setActiveLayer(key)}
                        >
                          {key === "title"
                            ? isInvitation
                              ? "Event Title"
                              : "Headline"
                            : key === "name"
                              ? isInvitation
                                ? "Names"
                                : "Name"
                              : key === "message"
                                ? isInvitation
                                  ? "Wording"
                                  : "Message"
                                : key === "date"
                                  ? isInvitation
                                    ? "Date & Time"
                                    : "Date"
                                  : key === "venue"
                                    ? "Venue"
                                    : "RSVP"}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="control-group">
                    <div className="control-row-between">
                      <span className="control-label">Text size</span>
                      <output className="control-value">{Math.round(textSizes[activeTextKey] ?? 34)}px</output>
                    </div>
                    <input
                      type="range"
                      min="14"
                      max="84"
                      aria-label={`${activeTextKey} font size`}
                      value={textSizes[activeTextKey] ?? 34}
                      onChange={(event) =>
                        setTextSizes((current) => ({
                          ...current,
                          [activeTextKey]: Number(event.target.value),
                        }))
                      }
                    />
                  </div>

                  <div className="control-group">
                    <span className="control-label">Text colour</span>
                    <div className="color-swatch-row">
                      {COLOR_SWATCHES.map((swatch) => (
                        <button
                          key={swatch.value}
                          type="button"
                          className={`color-swatch ${activeTextColor.toLowerCase() === swatch.value.toLowerCase() ? "swatch-active" : ""}`}
                          style={{ backgroundColor: swatch.value }}
                          aria-label={`Set ${activeTextKey} colour to ${swatch.label}`}
                          title={swatch.label}
                          onClick={() =>
                            setTextColors((current) => ({
                              ...current,
                              [activeTextKey]: swatch.value,
                            }))
                          }
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}

              {/* WISHES TAB */}
              {activeTab === "ideas" ? (
                <div className="panel-stack" role="tabpanel">
                  <p className="panel-helper">
                    Tap any message to apply it instantly onto your card:
                  </p>
                  <div className="ideas-list">
                    {ideas.map((idea) => (
                      <button
                        key={idea.tone}
                        type="button"
                        className="idea-chip"
                        onClick={() => {
                          updateValue("message", idea.text);
                          setActiveLayer("message");
                        }}
                      >
                        <span className="idea-tone">{idea.tone}</span>
                        <span className="idea-text">“{idea.text}”</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* MOBILE SAVE / DOWNLOAD TAB */}
              {activeTab === "save" ? (
                <div className="panel-stack" role="tabpanel">
                  <DownloadButtons
                    exportState={exportState}
                    onError={setError}
                    onDownloaded={() => setShareOrigin(window.location.origin)}
                  />
                  <p className="privacy-note">
                    100% private · Saved directly from your device with zero watermark.
                  </p>
                  {shareOrigin ? (
                    <ShareButtons
                      title={template.title}
                      category={template.category}
                      id={template.id}
                      origin={shareOrigin}
                    />
                  ) : null}
                </div>
              ) : null}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
