import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  set,
  unset,
  useClient,
  useDocumentOperation,
  useFormValue,
  type ArrayOfObjectsInputProps,
} from "sanity";

type TextKey = "title" | "name" | "message" | "date" | "venue" | "rsvp";
type TextAlign = "left" | "center" | "right";
type PhotoWindowShape =
  | "rounded-rect"
  | "arch"
  | "oval"
  | "circle"
  | "heart"
  | "diamond"
  | "star";

type CardTextItem = {
  _key: string;
  _type: "cardText";
  key: TextKey;
  default?: string;
  x: number;
  y: number;
  font: string;
  size: number;
  color: string;
  align: TextAlign;
};

type PhotoWindowValue = {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  radius?: number;
  shape?: PhotoWindowShape;
};

type ImageFieldValue = {
  asset?: {
    _ref?: string;
  };
};

const TEXT_KEY_OPTIONS: { key: TextKey; label: string; sample: string; defaultSize: number }[] = [
  { key: "title", label: "Title / Headline", sample: "Happy Birthday!", defaultSize: 56 },
  { key: "name", label: "Recipient Name", sample: "Dear Sarah", defaultSize: 40 },
  { key: "message", label: "Message", sample: "Wishing you joy, laughter & endless blessings.", defaultSize: 28 },
  { key: "date", label: "Date / Time", sample: "Saturday, 24 May · 7:00 PM", defaultSize: 26 },
  { key: "venue", label: "Venue", sample: "The Grand Lawn, Lahore", defaultSize: 24 },
  { key: "rsvp", label: "RSVP", sample: "RSVP: +92 300 0000000", defaultSize: 22 },
];

const FONT_OPTIONS = [
  { label: "Playfair Display (Classic Serif)", value: "Playfair Display" },
  { label: "Inter (Clean Modern)", value: "Inter" },
  { label: "Great Vibes (Script)", value: "Great Vibes" },
];

const COLOR_SWATCHES = [
  "#FFFFFF",
  "#FFF8EC",
  "#F4D484",
  "#1B2622",
  "#2B1D14",
  "#781E34",
  "#0F6B62",
  "#A67C32",
];

const PHOTO_SHAPES: { label: string; value: PhotoWindowShape }[] = [
  { label: "Rounded Rect", value: "rounded-rect" },
  { label: "Arch", value: "arch" },
  { label: "Circle", value: "circle" },
  { label: "Oval", value: "oval" },
  { label: "Heart", value: "heart" },
  { label: "Diamond", value: "diamond" },
  { label: "Star", value: "star" },
];

const LAYOUT_DIMS: Record<string, { w: number; h: number }> = {
  portrait: { w: 900, h: 1200 },
  square: { w: 1080, h: 1080 },
  landscape: { w: 1280, h: 720 },
};

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function round1(v: number) {
  return Math.round(v * 2) / 2;
}

function resolveSanityImageUrl(
  ref: string | undefined,
  projectId: string | undefined,
  dataset: string | undefined,
): { url: string | null; width?: number; height?: number } {
  if (!ref || !projectId || !dataset) return { url: null };
  // Standard Sanity image asset _ref format: image-<hash>-<w>x<h>-<ext>
  const match = /^image-([a-zA-Z0-9]+)-(\d+)x(\d+)-([a-z0-9]+)$/.exec(ref);
  if (!match) return { url: null };
  const [, id, w, h, ext] = match;
  return {
    url: `https://cdn.sanity.io/images/${projectId}/${dataset}/${id}-${w}x${h}.${ext}?w=900&auto=format`,
    width: Number(w),
    height: Number(h),
  };
}

function resolvePreviewFont(font: string): string {
  if (font === "Playfair Display") return "Georgia, 'Times New Roman', serif";
  if (font === "Great Vibes") return "'Brush Script MT', 'Segoe Script', cursive";
  return "system-ui, -apple-system, 'Segoe UI', sans-serif";
}

function windowShapeStyle(win: PhotoWindowValue): React.CSSProperties {
  const shape = win.shape ?? "rounded-rect";
  switch (shape) {
    case "circle":
    case "oval":
      return { borderRadius: "50%" };
    case "arch":
      return { borderRadius: "9999px 9999px 0 0" };
    case "rounded-rect":
      return { borderRadius: `${win.radius ?? 8}%` };
    case "diamond":
      return { clipPath: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)" };
    case "star":
      return {
        clipPath:
          "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)",
      };
    case "heart":
      return { borderRadius: "16%" };
    default:
      return { borderRadius: "6%" };
  }
}

function makeKey(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

type DragTarget =
  | {
      kind: "text";
      index: number;
      startClientX: number;
      startClientY: number;
      origX: number;
      origY: number;
    }
  | {
      kind: "photo-move" | "photo-resize";
      startClientX: number;
      startClientY: number;
      origX: number;
      origY: number;
      origW: number;
      origH: number;
    };

export function TemplateVisualEditor(props: ArrayOfObjectsInputProps) {
  const { value, onChange, renderDefault } = props;
  const items = useMemo(
    () => (Array.isArray(value) ? (value as unknown as CardTextItem[]) : []),
    [value],
  );

  const client = useClient({ apiVersion: "2024-10-01" });
  const cfg = client.config();
  const docId = (useFormValue(["_id"]) as string | undefined) ?? "";
  const publishedId = docId.replace(/^drafts\./, "");
  const { patch } = useDocumentOperation(publishedId || "new-template", "template");

  const background = useFormValue(["background"]) as ImageFieldValue | undefined;
  const layout = (useFormValue(["layout"]) as string | undefined) || "portrait";
  const photoWindow = useFormValue(["photoWindow"]) as PhotoWindowValue | undefined;
  const templateTitle = (useFormValue(["title"]) as string | undefined) || "Celebration Card";

  const [selected, setSelected] = useState<string>(items[0]?._key ?? "");
  const [showRaw, setShowRaw] = useState(false);
  const [previewWidth, setPreviewWidth] = useState(340);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragTarget | null>(null);

  const resolvedImg = useMemo(
    () => resolveSanityImageUrl(background?.asset?._ref, cfg.projectId, cfg.dataset),
    [background?.asset?._ref, cfg.projectId, cfg.dataset],
  );

  const dims = LAYOUT_DIMS[layout] ?? LAYOUT_DIMS.portrait;
  const aspectW = resolvedImg.width ?? dims.w;
  const aspectH = resolvedImg.height ?? dims.h;

  const activeIndex = useMemo(() => {
    if (selected === "__photo__") return -1;
    const idx = items.findIndex((it) => it._key === selected);
    return idx >= 0 ? idx : items.length > 0 ? 0 : -1;
  }, [items, selected]);

  const activeText = activeIndex >= 0 ? items[activeIndex] : null;
  const hasPhotoWindow = Boolean(
    photoWindow &&
      typeof photoWindow.width === "number" &&
      photoWindow.width > 0 &&
      typeof photoWindow.height === "number" &&
      photoWindow.height > 0,
  );

  const updateTexts = useCallback(
    (next: CardTextItem[]) => {
      onChange(next.length > 0 ? set(next) : unset());
    },
    [onChange],
  );

  const updateTextAt = useCallback(
    (index: number, partial: Partial<CardTextItem>) => {
      const next = items.map((item, i) => (i === index ? { ...item, ...partial } : item));
      updateTexts(next);
    },
    [items, updateTexts],
  );

  const patchPhotoWindow = useCallback(
    (next: PhotoWindowValue | null) => {
      if (!publishedId || patch.disabled) return;
      if (next === null) {
        patch.execute([{ unset: ["photoWindow"] }]);
      } else {
        patch.execute([{ set: { photoWindow: next } }]);
      }
    },
    [patch, publishedId],
  );

  const applyPreset = (preset: "classic" | "photo" | "invitation" | "minimal") => {
    if (preset === "classic") {
      const next: CardTextItem[] = [
        { _key: makeKey("t"), _type: "cardText", key: "title", default: templateTitle || "Happy Birthday!", x: 50, y: 14, font: "Playfair Display", size: 54, color: "#1B2622", align: "center" },
        { _key: makeKey("t"), _type: "cardText", key: "name", default: "Dear Friend", x: 50, y: 50, font: "Playfair Display", size: 42, color: "#781E34", align: "center" },
        { _key: makeKey("t"), _type: "cardText", key: "message", default: "Wishing you a wonderful day filled with joy and laughter.", x: 50, y: 74, font: "Inter", size: 26, color: "#2B1D14", align: "center" },
      ];
      updateTexts(next);
      setSelected(next[0]._key);
    } else if (preset === "photo") {
      const next: CardTextItem[] = [
        { _key: makeKey("t"), _type: "cardText", key: "title", default: "Happy Celebration", x: 50, y: 10, font: "Playfair Display", size: 50, color: "#1B2622", align: "center" },
        { _key: makeKey("t"), _type: "cardText", key: "name", default: "Dear Sarah", x: 50, y: 76, font: "Playfair Display", size: 38, color: "#1B2622", align: "center" },
        { _key: makeKey("t"), _type: "cardText", key: "message", default: "Warmest wishes on your special day!", x: 50, y: 85, font: "Inter", size: 24, color: "#475551", align: "center" },
      ];
      updateTexts(next);
      patchPhotoWindow({ x: 18, y: 20, width: 64, height: 50, radius: 6, shape: "rounded-rect" });
      setSelected(next[0]._key);
    } else if (preset === "invitation") {
      const next: CardTextItem[] = [
        { _key: makeKey("t"), _type: "cardText", key: "title", default: "You're Invited!", x: 50, y: 14, font: "Playfair Display", size: 52, color: "#1B2622", align: "center" },
        { _key: makeKey("t"), _type: "cardText", key: "name", default: "Aisha & Hamza", x: 50, y: 34, font: "Playfair Display", size: 44, color: "#A67C32", align: "center" },
        { _key: makeKey("t"), _type: "cardText", key: "message", default: "Join us to celebrate this special evening together", x: 50, y: 50, font: "Inter", size: 24, color: "#2B1D14", align: "center" },
        { _key: makeKey("t"), _type: "cardText", key: "date", default: "Saturday, 24 May · 7:00 PM", x: 50, y: 66, font: "Inter", size: 26, color: "#1B2622", align: "center" },
        { _key: makeKey("t"), _type: "cardText", key: "venue", default: "The Grand Lawn, Lahore", x: 50, y: 76, font: "Inter", size: 24, color: "#2B1D14", align: "center" },
        { _key: makeKey("t"), _type: "cardText", key: "rsvp", default: "RSVP: +92 300 0000000", x: 50, y: 86, font: "Inter", size: 20, color: "#475551", align: "center" },
      ];
      updateTexts(next);
      setSelected(next[0]._key);
    } else {
      const next: CardTextItem[] = [
        { _key: makeKey("t"), _type: "cardText", key: "title", default: "Warmest Wishes", x: 50, y: 40, font: "Playfair Display", size: 56, color: "#FFFFFF", align: "center" },
        { _key: makeKey("t"), _type: "cardText", key: "message", default: "May your days be bright and full of happiness.", x: 50, y: 56, font: "Inter", size: 28, color: "#FFF8EC", align: "center" },
      ];
      updateTexts(next);
      setSelected(next[0]._key);
    }
  };

  const addTextLine = (key: TextKey) => {
    const meta = TEXT_KEY_OPTIONS.find((k) => k.key === key) ?? TEXT_KEY_OPTIONS[0];
    const nextItem: CardTextItem = {
      _key: makeKey("t"),
      _type: "cardText",
      key,
      default: meta.sample,
      x: 50,
      y: clamp(16 + items.length * 14, 10, 88),
      font: key === "title" || key === "name" ? "Playfair Display" : "Inter",
      size: meta.defaultSize,
      color: items[0]?.color || "#1B2622",
      align: "center",
    };
    const next = [...items, nextItem];
    updateTexts(next);
    setSelected(nextItem._key);
  };

  const removeTextAt = (index: number) => {
    const next = items.filter((_, i) => i !== index);
    updateTexts(next);
    setSelected(next[0]?._key ?? "");
  };

  const onCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!drag || !rect || rect.width <= 0 || rect.height <= 0) return;

    const dxPct = ((e.clientX - drag.startClientX) / rect.width) * 100;
    const dyPct = ((e.clientY - drag.startClientY) / rect.height) * 100;

    if (drag.kind === "text") {
      let nx = round1(clamp(drag.origX + dxPct, 2, 98));
      const ny = round1(clamp(drag.origY + dyPct, 2, 96));
      if (Math.abs(nx - 50) <= 1.5) nx = 50; // subtle center snap
      updateTextAt(drag.index, { x: nx, y: ny });
    } else if (drag.kind === "photo-move" && photoWindow) {
      const w = drag.origW;
      const h = drag.origH;
      let nx = round1(clamp(drag.origX + dxPct, 0, 100 - w));
      const ny = round1(clamp(drag.origY + dyPct, 0, 100 - h));
      if (Math.abs(nx + w / 2 - 50) <= 1.5) nx = round1((100 - w) / 2);
      patchPhotoWindow({ ...photoWindow, x: nx, y: ny });
    } else if (drag.kind === "photo-resize" && photoWindow) {
      const nw = round1(clamp(drag.origW + dxPct, 12, 100 - drag.origX));
      const nh = round1(clamp(drag.origH + dyPct, 12, 100 - drag.origY));
      patchPhotoWindow({ ...photoWindow, width: nw, height: nh });
    }
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  // Measure preview width so font size scaling matches CardRenderer (`baseSize / 9.2 cqw`)
  const canvasCallbackRef = useCallback((node: HTMLDivElement | null) => {
    canvasRef.current = node;
    if (node) {
      const w = node.getBoundingClientRect().width;
      if (w > 60) setPreviewWidth(w);
    }
  }, []);

  const usedKeys = new Set(items.map((i) => i.key));
  const remainingKeys = TEXT_KEY_OPTIONS.filter((opt) => !usedKeys.has(opt.key));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Helper banner */}
      <div
        style={{
          padding: "10px 12px",
          borderRadius: 8,
          background: "rgba(37, 99, 235, 0.08)",
          border: "1px solid rgba(37, 99, 235, 0.25)",
          fontSize: 13,
          lineHeight: 1.5,
        }}
      >
        <strong>Visual Card Designer:</strong> Upload a clean background PNG/JPG/WebP in{" "}
        <em>Design &amp; Artwork</em> (without the editable words baked into the picture), then{" "}
        <strong>drag text lines &amp; the photo frame directly onto your card below</strong>.
        Everything here automatically converts to WebP and becomes fully editable for visitors.
      </div>

      {/* One-click starter presets */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
        <span style={{ fontSize: 12, fontWeight: 600, opacity: 0.75, marginRight: 4 }}>
          Quick presets:
        </span>
        {(
          [
            ["classic", "Classic Card"],
            ["photo", "Photo Frame Card"],
            ["invitation", "Invitation Card"],
            ["minimal", "Minimal Quote"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => applyPreset(id)}
            style={{
              padding: "5px 10px",
              borderRadius: 6,
              border: "1px solid rgba(128,128,128,0.35)",
              background: "transparent",
              color: "inherit",
              fontSize: 12,
              cursor: "pointer",
            }}
          >
            + {label}
          </button>
        ))}
      </div>

      {/* Main split: Live Canvas + Inspector */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(250px, 360px) minmax(240px, 1fr)",
          gap: 16,
          alignItems: "start",
        }}
      >
        {/* Interactive Canvas */}
        <div>
          <div
            ref={canvasCallbackRef}
            onPointerMove={onCanvasPointerMove}
            onPointerUp={endDrag}
            onPointerLeave={endDrag}
            style={{
              position: "relative",
              width: "100%",
              aspectRatio: `${aspectW} / ${aspectH}`,
              borderRadius: 10,
              overflow: "hidden",
              border: "1px solid rgba(128,128,128,0.35)",
              background: resolvedImg.url
                ? "#f3f1ec"
                : "linear-gradient(135deg, #f3ede2 0%, #e7dfd1 100%)",
              userSelect: "none",
              touchAction: "none",
              boxShadow: "0 6px 22px rgba(0,0,0,0.12)",
            }}
          >
            {resolvedImg.url ? (
              <img
                src={resolvedImg.url}
                alt="Template preview"
                draggable={false}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  pointerEvents: "none",
                }}
              />
            ) : (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 20,
                  textAlign: "center",
                  color: "#5c5347",
                  fontSize: 13,
                }}
              >
                Upload a PNG, JPG, or WebP in the “Background image” field to preview it here.
              </div>
            )}

            {/* Center snap guide */}
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: "50%",
                width: 1,
                background: "rgba(37,99,235,0.22)",
                pointerEvents: "none",
              }}
            />

            {/* Draggable Photo Window */}
            {hasPhotoWindow && photoWindow ? (
              <div
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setSelected("__photo__");
                  dragRef.current = {
                    kind: "photo-move",
                    startClientX: e.clientX,
                    startClientY: e.clientY,
                    origX: photoWindow.x ?? 18,
                    origY: photoWindow.y ?? 20,
                    origW: photoWindow.width ?? 64,
                    origH: photoWindow.height ?? 50,
                  };
                }}
                style={{
                  position: "absolute",
                  left: `${photoWindow.x ?? 18}%`,
                  top: `${photoWindow.y ?? 20}%`,
                  width: `${photoWindow.width ?? 64}%`,
                  height: `${photoWindow.height ?? 50}%`,
                  background: "rgba(15, 107, 98, 0.22)",
                  border:
                    selected === "__photo__"
                      ? "2px solid #2563eb"
                      : "2px dashed rgba(15, 107, 98, 0.9)",
                  boxSizing: "border-box",
                  cursor: "move",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  textShadow: "0 1px 4px rgba(0,0,0,0.7)",
                  fontSize: 12,
                  fontWeight: 700,
                  ...windowShapeStyle(photoWindow),
                }}
              >
                <span>Photo Frame ({photoWindow.shape ?? "rounded-rect"})</span>
                <div
                  title="Drag to resize photo window"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setSelected("__photo__");
                    dragRef.current = {
                      kind: "photo-resize",
                      startClientX: e.clientX,
                      startClientY: e.clientY,
                      origX: photoWindow.x ?? 18,
                      origY: photoWindow.y ?? 20,
                      origW: photoWindow.width ?? 64,
                      origH: photoWindow.height ?? 50,
                    };
                  }}
                  style={{
                    position: "absolute",
                    right: -6,
                    bottom: -6,
                    width: 14,
                    height: 14,
                    borderRadius: 3,
                    background: "#2563eb",
                    border: "2px solid #fff",
                    cursor: "nwse-resize",
                  }}
                />
              </div>
            ) : null}

            {/* Draggable Text Layers */}
            {items.map((item, idx) => {
              const isSelected = idx === activeIndex;
              const fontPx = Math.max(9, ((item.size || 32) / 9.2 / 100) * previewWidth);
              const translate =
                item.align === "center"
                  ? "translateX(-50%)"
                  : item.align === "right"
                    ? "translateX(-100%)"
                    : "none";
              return (
                <div
                  key={item._key || `${item.key}-${idx}`}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setSelected(item._key);
                    dragRef.current = {
                      kind: "text",
                      index: idx,
                      startClientX: e.clientX,
                      startClientY: e.clientY,
                      origX: item.x ?? 50,
                      origY: item.y ?? 20,
                    };
                  }}
                  style={{
                    position: "absolute",
                    left: `${item.x ?? 50}%`,
                    top: `${item.y ?? 20}%`,
                    transform: translate,
                    maxWidth: "88%",
                    color: item.color || "#ffffff",
                    fontFamily: resolvePreviewFont(item.font || "Inter"),
                    fontSize: `${fontPx}px`,
                    lineHeight: 1.2,
                    textAlign: item.align || "center",
                    fontWeight: item.key === "title" || item.key === "name" ? 700 : 500,
                    padding: "2px 6px",
                    borderRadius: 4,
                    cursor: "grab",
                    outline: isSelected
                      ? "2px solid #2563eb"
                      : "1px dashed rgba(37,99,235,0.45)",
                    background: isSelected ? "rgba(37,99,235,0.12)" : "transparent",
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {item.default?.trim() || `[${item.key}]`}
                </div>
              );
            })}
          </div>
          <div style={{ fontSize: 11, opacity: 0.7, marginTop: 6, textAlign: "center" }}>
            Drag any text or photo frame to move · Snaps gently to center (50%)
          </div>
        </div>

        {/* Right-side Inspector */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 12,
            padding: 12,
            borderRadius: 8,
            border: "1px solid rgba(128,128,128,0.28)",
          }}
        >
          {/* Layer pills */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
              Editable Layers ({items.length})
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {items.map((item, idx) => (
                <button
                  key={item._key || idx}
                  type="button"
                  onClick={() => setSelected(item._key)}
                  style={{
                    padding: "4px 9px",
                    borderRadius: 6,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    border:
                      idx === activeIndex
                        ? "1px solid #2563eb"
                        : "1px solid rgba(128,128,128,0.35)",
                    background: idx === activeIndex ? "#2563eb" : "transparent",
                    color: idx === activeIndex ? "#fff" : "inherit",
                  }}
                >
                  {item.key}
                </button>
              ))}
              {hasPhotoWindow ? (
                <button
                  type="button"
                  onClick={() => setSelected("__photo__")}
                  style={{
                    padding: "4px 9px",
                    borderRadius: 6,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    border:
                      selected === "__photo__"
                        ? "1px solid #0f6b62"
                        : "1px solid rgba(15,107,98,0.5)",
                    background: selected === "__photo__" ? "#0f6b62" : "transparent",
                    color: selected === "__photo__" ? "#fff" : "inherit",
                  }}
                >
                  Photo Frame
                </button>
              ) : null}
            </div>
            {remainingKeys.length > 0 ? (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 8 }}>
                {remainingKeys.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => addTextLine(opt.key)}
                    style={{
                      padding: "3px 8px",
                      borderRadius: 5,
                      fontSize: 11,
                      border: "1px dashed rgba(128,128,128,0.45)",
                      background: "transparent",
                      color: "inherit",
                      cursor: "pointer",
                    }}
                  >
                    + Add {opt.key}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Photo Window quick toggle & controls */}
          <div
            style={{
              paddingTop: 8,
              borderTop: "1px solid rgba(128,128,128,0.22)",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={hasPhotoWindow}
                onChange={(e) => {
                  if (e.target.checked) {
                    patchPhotoWindow({
                      x: 18,
                      y: 20,
                      width: 64,
                      height: 48,
                      radius: 6,
                      shape: "rounded-rect",
                    });
                    setSelected("__photo__");
                  } else {
                    patchPhotoWindow(null);
                    setSelected(items[0]?._key ?? "");
                  }
                }}
              />
              Enable Photo Window (auto-cutout from PNG)
            </label>

            {selected === "__photo__" && hasPhotoWindow && photoWindow ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ minWidth: 60 }}>Shape</span>
                  <select
                    value={photoWindow.shape ?? "rounded-rect"}
                    onChange={(e) =>
                      patchPhotoWindow({
                        ...photoWindow,
                        shape: e.target.value as PhotoWindowShape,
                      })
                    }
                    style={{ flex: 1, padding: "4px 6px", borderRadius: 5 }}
                  >
                    {PHOTO_SHAPES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                {(photoWindow.shape ?? "rounded-rect") === "rounded-rect" ? (
                  <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span style={{ minWidth: 60 }}>Radius {photoWindow.radius ?? 6}%</span>
                    <input
                      type="range"
                      min={0}
                      max={30}
                      value={photoWindow.radius ?? 6}
                      onChange={(e) =>
                        patchPhotoWindow({ ...photoWindow, radius: Number(e.target.value) })
                      }
                      style={{ flex: 1 }}
                    />
                  </label>
                ) : null}
                <div style={{ fontSize: 11, opacity: 0.72 }}>
                  X: {photoWindow.x ?? 0}% · Y: {photoWindow.y ?? 0}% · W: {photoWindow.width ?? 0}% · H:{" "}
                  {photoWindow.height ?? 0}%
                </div>
              </div>
            ) : null}
          </div>

          {/* Active Text Layer Inspector */}
          {activeText && activeIndex >= 0 ? (
            <div
              style={{
                paddingTop: 8,
                borderTop: "1px solid rgba(128,128,128,0.22)",
                display: "flex",
                flexDirection: "column",
                gap: 9,
                fontSize: 12,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong>Editing: {activeText.key}</strong>
                <button
                  type="button"
                  onClick={() => removeTextAt(activeIndex)}
                  style={{
                    padding: "3px 8px",
                    borderRadius: 5,
                    border: "1px solid rgba(220,38,38,0.45)",
                    background: "transparent",
                    color: "#dc2626",
                    fontSize: 11,
                    cursor: "pointer",
                  }}
                >
                  Remove
                </button>
              </div>

              <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span>Default text (editable by visitors)</span>
                <input
                  type="text"
                  value={activeText.default ?? ""}
                  onChange={(e) => updateTextAt(activeIndex, { default: e.target.value })}
                  placeholder="Enter default text..."
                  style={{
                    padding: "6px 8px",
                    borderRadius: 6,
                    border: "1px solid rgba(128,128,128,0.35)",
                    fontSize: 13,
                  }}
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span>Font</span>
                <select
                  value={activeText.font || "Inter"}
                  onChange={(e) => updateTextAt(activeIndex, { font: e.target.value })}
                  style={{
                    padding: "6px 8px",
                    borderRadius: 6,
                    border: "1px solid rgba(128,128,128,0.35)",
                  }}
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span>Font size: {activeText.size ?? 32}px</span>
                <input
                  type="range"
                  min={14}
                  max={110}
                  value={activeText.size ?? 32}
                  onChange={(e) => updateTextAt(activeIndex, { size: Number(e.target.value) })}
                />
              </label>

              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                <span>Text colour</span>
                <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                  <input
                    type="color"
                    value={
                      /^#[0-9a-fA-F]{6}$/.test(activeText.color || "")
                        ? activeText.color
                        : "#1B2622"
                    }
                    onChange={(e) => updateTextAt(activeIndex, { color: e.target.value })}
                    style={{ width: 32, height: 28, padding: 0, border: "none", cursor: "pointer" }}
                  />
                  <input
                    type="text"
                    value={activeText.color ?? "#FFFFFF"}
                    onChange={(e) => updateTextAt(activeIndex, { color: e.target.value })}
                    style={{
                      width: 84,
                      padding: "4px 6px",
                      borderRadius: 5,
                      border: "1px solid rgba(128,128,128,0.35)",
                      fontFamily: "monospace",
                    }}
                  />
                  {COLOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      title={hex}
                      onClick={() => updateTextAt(activeIndex, { color: hex })}
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: "50%",
                        background: hex,
                        border:
                          activeText.color?.toUpperCase() === hex
                            ? "2px solid #2563eb"
                            : "1px solid rgba(128,128,128,0.5)",
                        cursor: "pointer",
                      }}
                    />
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <span>Align:</span>
                {(["left", "center", "right"] as TextAlign[]).map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => updateTextAt(activeIndex, { align: a })}
                    style={{
                      padding: "4px 9px",
                      borderRadius: 5,
                      fontSize: 11,
                      cursor: "pointer",
                      border: "1px solid rgba(128,128,128,0.35)",
                      background: activeText.align === a ? "#2563eb" : "transparent",
                      color: activeText.align === a ? "#fff" : "inherit",
                    }}
                  >
                    {a}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => updateTextAt(activeIndex, { x: 50 })}
                  style={{
                    marginLeft: "auto",
                    padding: "4px 8px",
                    borderRadius: 5,
                    fontSize: 11,
                    cursor: "pointer",
                    border: "1px solid rgba(128,128,128,0.35)",
                    background: "transparent",
                    color: "inherit",
                  }}
                >
                  Center X
                </button>
              </div>

              <div style={{ fontSize: 11, opacity: 0.72 }}>
                Position: X {activeText.x ?? 50}% · Y {activeText.y ?? 20}%
              </div>
            </div>
          ) : (
            <div style={{ fontSize: 12, opacity: 0.75 }}>
              Pick a quick preset above or click “+ Add title” to place editable text on your card.
            </div>
          )}
        </div>
      </div>

      {/* Collapsible raw Sanity array editor for power users */}
      <div>
        <button
          type="button"
          onClick={() => setShowRaw((v) => !v)}
          style={{
            padding: "4px 10px",
            borderRadius: 6,
            border: "1px solid rgba(128,128,128,0.3)",
            background: "transparent",
            color: "inherit",
            fontSize: 12,
            cursor: "pointer",
          }}
        >
          {showRaw ? "Hide raw coordinate fields ▲" : "Show raw coordinate fields ▼"}
        </button>
        {showRaw ? <div style={{ marginTop: 10 }}>{renderDefault(props)}</div> : null}
      </div>
    </div>
  );
}
