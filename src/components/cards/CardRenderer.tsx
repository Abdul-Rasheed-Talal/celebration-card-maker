import Image from "next/image";
import type { PointerEvent as ReactPointerEvent } from "react";
import type {
  CardLayerKey,
  CardTemplate,
  CardTextKey,
  LayerPosition,
  PhotoTransform,
} from "@/lib/types";
import { getOverlayBackgroundSrc } from "@/lib/photo-window";

type Props = {
  template: CardTemplate;
  values?: Partial<Record<CardTextKey, string>>;
  photoSrc?: string;
  editable?: boolean;
  activeLayer?: CardLayerKey | null;
  positions?: Partial<Record<CardLayerKey, LayerPosition>>;
  photoTransform?: PhotoTransform;
  textSizes?: Partial<Record<CardTextKey, number>>;
  onLayerPointerDown?: (
    event: ReactPointerEvent<HTMLElement>,
    layer: CardLayerKey,
    mode: "move" | "resize" | "pan",
  ) => void;
  eager?: boolean;
  className?: string;
};

export default function CardRenderer({
  template,
  values = {},
  photoSrc,
  editable = false,
  activeLayer = null,
  positions = {},
  photoTransform = { x: 0, y: 0, scale: 1 },
  textSizes = {},
  onLayerPointerDown,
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

  return (
    <div
      className={`card-canvas ${editable ? "card-canvas-editable" : ""} ${className}`}
      style={{ aspectRatio: `${template.width} / ${template.height}` }}
      aria-label={template.title}
    >
      {template.photoWindow && (photoSrc || editable) ? (
        <div
          className={`card-photo-layer ${
            photoSrc ? "has-photo" : "photo-placeholder"
          } ${editable ? "card-photo-editable" : ""}`}
          onPointerDown={
            editable
              ? (event) => handlePointerDown(event, "photo", "pan")
              : undefined
          }
        >
          {photoSrc ? (
            <Image
              src={photoSrc}
              alt="Your uploaded photo"
              fill
              unoptimized
              sizes="(max-width: 640px) 70vw, 400px"
              className="card-photo-image"
              style={{
                transform: `translate(${photoTransform.x}%, ${photoTransform.y}%) scale(${photoTransform.scale})`,
                transformOrigin: "center",
              }}
            />
          ) : (
            <span>Add photo</span>
          )}
        </div>
      ) : null}
      <Image
        src={editable ? getOverlayBackgroundSrc(template.background) : template.background}
        alt={template.alt}
        width={template.width}
        height={template.height}
        sizes="(max-width: 640px) 85vw, (max-width: 1024px) 40vw, 22vw"
        priority={eager}
        unoptimized
        className={`card-background ${editable ? "card-overlay" : ""}`}
        style={editable ? { pointerEvents: "none" } : undefined}
      />
      {editable && template.photoWindow && activeLayer === "photo" ? (
        <span
          className="card-photo-window-selection"
          aria-hidden="true"
          style={{
            left: `${template.photoWindow.x}%`,
            top: `${template.photoWindow.y}%`,
            width: `${template.photoWindow.width}%`,
            height: `${template.photoWindow.height}%`,
          }}
        />
      ) : null}
      {template.texts.map((text) => {
        const content = values[text.key] ?? text.default;
        if (!content) return null;
        const position = positions[text.key] ?? { x: text.x, y: text.y };
        const translate =
          text.align === "center"
            ? "translateX(-50%)"
            : text.align === "right"
              ? "translateX(-100%)"
              : undefined;

        return (
          <span
            key={text.key}
            className={`card-text card-text-${text.key} ${
              editable ? "card-text-editable" : ""
            } ${
              editable && activeLayer === text.key ? "card-layer-selected" : ""
            }`}
            style={{
              left: `${position.x}%`,
              top: `${position.y}%`,
              color: text.color,
              fontFamily:
                text.font === "Playfair Display"
                  ? "var(--font-playfair)"
                  : "var(--font-inter)",
              fontSize: `${(textSizes[text.key] ?? text.size) / 10.8}cqw`,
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
