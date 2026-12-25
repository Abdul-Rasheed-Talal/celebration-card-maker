import Image from "next/image";
import { memo, type PointerEvent as ReactPointerEvent } from "react";
import type {
  CardFontStyle,
  CardLayerKey,
  CardTemplate,
  CardTextKey,
  LayerPosition,
  PhotoTransform,
} from "@/lib/types";
import { getOverlayBackgroundSrc, getPhotoWindowStyle } from "@/lib/photo-window";

type Props = {
  template: CardTemplate;
  values?: Partial<Record<CardTextKey, string>>;
  photoSrc?: string;
  editable?: boolean;
  activeLayer?: CardLayerKey | null;
  positions?: Partial<Record<CardLayerKey, LayerPosition>>;
  photoTransform?: PhotoTransform;
  textSizes?: Partial<Record<CardTextKey, number>>;
  textColors?: Partial<Record<CardTextKey, string>>;
  fontStyle?: CardFontStyle;
  onLayerPointerDown?: (
    event: ReactPointerEvent<HTMLElement>,
    layer: CardLayerKey,
    mode: "move" | "resize" | "pan",
  ) => void;
  onEmptyPhotoClick?: () => void;
  eager?: boolean;
  className?: string;
};

function resolveFontFamily(defaultFont: string, key: CardTextKey, fontStyle?: CardFontStyle): string {
  if (fontStyle === "script" && (key === "title" || key === "name")) {
    return "var(--font-script), var(--font-playfair), Georgia, serif";
  }
  if (fontStyle === "modern") {
    return "var(--font-inter), system-ui, sans-serif";
  }
  if (fontStyle === "classic") {
    return key === "title" || key === "name"
      ? "var(--font-playfair), Georgia, serif"
      : "var(--font-inter), system-ui, sans-serif";
  }
  if (defaultFont === "Great Vibes") {
    return "var(--font-script), var(--font-playfair), Georgia, serif";
  }
  return defaultFont === "Playfair Display"
    ? "var(--font-playfair), Georgia, serif"
    : "var(--font-inter), system-ui, sans-serif";
}

function CardRenderer({
  template,
  values = {},
  photoSrc,
  editable = false,
  activeLayer = null,
  positions = {},
  photoTransform = { x: 0, y: 0, scale: 1, rotate: 0, fit: "cover", focalY: 32 },
  textSizes = {},
  textColors = {},
  fontStyle,
  onLayerPointerDown,
  onEmptyPhotoClick,
  eager = false,
  className = "",
}: Props) {
  const handlePointerDown = (
    event: ReactPointerEvent<HTMLElement>,
    layer: CardLayerKey,
    mode: "move" | "resize" | "pan",
  ) => {
    if (!editable || !onLayerPointerDown) return;
    event.preventDefault();
    event.stopPropagation();
    onLayerPointerDown(event, layer, mode);
  };

  const windowStyle = template.photoWindow ? getPhotoWindowStyle(template.photoWindow) : undefined;
  const fitMode = photoTransform.fit ?? "cover";
  const rotateDeg = photoTransform.rotate ?? 0;
  const focalY = photoTransform.focalY ?? 32;
  const isDarkCard = template.texts.some((t) => t.color.toUpperCase().startsWith("#FF") || t.color.toUpperCase().startsWith("#F"));

  const useOverlay = (editable || Boolean(photoSrc)) && Boolean(template.photoWindow);
  const isLandscape = template.width > template.height;

  return (
    <div
      className={`card-canvas ${isLandscape ? "card-canvas-landscape" : ""} ${editable ? "card-canvas-editable" : ""} ${className}`}
      style={{ aspectRatio: `${template.width} / ${template.height}` }}
      aria-label={template.title}
    >
      {/* Photo Layer: precisely positioned and clipped to template.photoWindow */}
      {template.photoWindow && (photoSrc || editable) ? (
        <div
          className={`card-photo-layer ${
            photoSrc ? "has-photo" : "photo-placeholder"
          } ${editable ? "card-photo-editable" : ""}`}
          style={windowStyle}
          onPointerDown={
            editable && photoSrc
              ? (event) => handlePointerDown(event, "photo", "pan")
              : undefined
          }
          onClick={editable && !photoSrc && onEmptyPhotoClick ? onEmptyPhotoClick : undefined}
        >
          {photoSrc ? (
            <>
              {/* Soft blurred backdrop when using Fit Whole Photo ("contain") */}
              {fitMode === "contain" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photoSrc}
                  alt=""
                  aria-hidden="true"
                  className="card-photo-backdrop"
                />
              ) : null}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoSrc}
                alt={editable ? "Your uploaded photo" : `Sample photo in the ${template.title} ${template.occasion} card template`}
                className="card-photo-image"
                loading={eager ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
                style={{
                  objectFit: fitMode,
                  objectPosition: `50% ${focalY}%`,
                  transform: `translate(${photoTransform.x}%, ${photoTransform.y}%) scale(${photoTransform.scale}) rotate(${rotateDeg}deg)`,
                  transformOrigin: "center",
                }}
              />
            </>
          ) : (
            <div className="photo-placeholder-inner">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2.5" />
                <circle cx="12" cy="12" r="3.2" />
                <path d="M8.5 5 10 3h4l1.5 2" />
              </svg>
              <span>Tap to add photo</span>
            </div>
          )}
        </div>
      ) : null}

      {/* Card Artwork / Transparent Frame Overlay */}
      <Image
        src={useOverlay ? getOverlayBackgroundSrc(template.background) : template.background}
        alt={template.alt}
        width={template.width}
        height={template.height}
        sizes="(max-width: 640px) 85vw, (max-width: 1024px) 42vw, 24vw"
        preload={eager}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        unoptimized
        className={`card-background ${useOverlay ? "card-overlay" : ""}`}
        style={editable ? { pointerEvents: "none" } : undefined}
      />

      {/* Active Photo Selection Outline (hidden on export via .card-exporting) */}
      {editable && template.photoWindow && activeLayer === "photo" && photoSrc ? (
        <span
          className="card-photo-window-selection"
          aria-hidden="true"
          style={windowStyle}
        />
      ) : null}

      {/* Editable Typography Layers */}
      {template.texts.map((text) => {
        const content = values[text.key] ?? text.default;
        if (!content || !content.trim()) return null;
        const position = positions[text.key] ?? { x: text.x, y: text.y };
        const translate =
          text.align === "center"
            ? "translateX(-50%)"
            : text.align === "right"
              ? "translateX(-100%)"
              : undefined;

        const baseSize = textSizes[text.key] ?? text.size;
        const scriptBoost = fontStyle === "script" && (text.key === "title" || text.key === "name") ? 1.18 : 1;
        const fontSizeCqw = (baseSize * scriptBoost) / 9.2;

        return (
          <span
            key={text.key}
            className={`card-text card-text-${text.key} ${
              isDarkCard ? "card-text-on-dark" : "card-text-on-light"
            } ${editable ? "card-text-editable" : ""} ${
              editable && activeLayer === text.key ? "card-layer-selected" : ""
            }`}
            style={{
              left: `${position.x}%`,
              top: `${position.y}%`,
              color: textColors[text.key] ?? text.color,
              fontFamily: resolveFontFamily(text.font, text.key, fontStyle),
              fontSize: `${fontSizeCqw}cqw`,
              textAlign: text.align,
              transform: translate,
            }}
            onPointerDown={
              editable
                ? (event) => handlePointerDown(event, text.key, "move")
                : undefined
            }
          >
            {content}
            {editable && activeLayer === text.key ? (
              <button
                type="button"
                className="layer-resize-handle text-resize-handle"
                aria-label={`Resize ${text.key}`}
                onPointerDown={(event) => handlePointerDown(event, text.key, "resize")}
              />
            ) : null}
          </span>
        );
      })}
    </div>
  );
}

export default memo(CardRenderer);
