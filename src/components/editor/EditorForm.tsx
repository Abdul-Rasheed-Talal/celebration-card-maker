"use client";

import { useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import CardRenderer from "@/components/cards/CardRenderer";
import DownloadButtons from "./DownloadButtons";
import ShareButtons from "./ShareButtons";
import type {
  CardLayerKey,
  CardTemplate,
  CardTextKey,
  LayerPosition,
  PhotoTransform,
} from "@/lib/types";

type DragMode = "move" | "resize" | "pan";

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

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const clampPhotoTransform = (transform: PhotoTransform): PhotoTransform => {
  const maxOffset = (transform.scale - 1) * 50;
  return {
    scale: clamp(transform.scale, 1, 3),
    x: clamp(transform.x, -maxOffset, maxOffset),
    y: clamp(transform.y, -maxOffset, maxOffset),
  };
};

const distanceBetween = (first: PointerPoint, second: PointerPoint) =>
  Math.hypot(second.x - first.x, second.y - first.y);

export default function EditorForm({ template }: { template: CardTemplate }) {
  const [values, setValues] = useState<Partial<Record<CardTextKey, string>>>(() =>
    Object.fromEntries(template.texts.map((text) => [text.key, text.default])),
  );
  const [positions, setPositions] = useState<Partial<Record<CardLayerKey, LayerPosition>>>({});
  const [photoTransform, setPhotoTransform] = useState<PhotoTransform>({
    x: 0,
    y: 0,
    scale: 1,
  });
  const [textSizes, setTextSizes] = useState<Partial<Record<CardTextKey, number>>>(() =>
    Object.fromEntries(template.texts.map((text) => [text.key, text.size])),
  );
  const [activeLayer, setActiveLayer] = useState<CardLayerKey>("name");
  const [photoSrc, setPhotoSrc] = useState<string>();
  const [error, setError] = useState("");
  const [shareOrigin, setShareOrigin] = useState("");
  const cardRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const photoPointersRef = useRef(new Map<number, PointerPoint>());
  const pinchRef = useRef<PinchState | null>(null);

  const updateValue = (key: CardTextKey, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const handlePhoto = (file?: File) => {
    setError("");
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file to add a photo.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Choose a photo smaller than 5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoSrc(reader.result);
        setPhotoTransform({ x: 0, y: 0, scale: 1 });
        setActiveLayer("photo");
      } else {
        setError("We couldn’t read that photo. Please choose another file.");
      }
    };
    reader.onerror = () => setError("We couldn’t read that photo. Please choose another file.");
    reader.readAsDataURL(file);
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
        setPhotoTransform((current) =>
          clampPhotoTransform({ ...current, scale }),
        );
      }
      return;
    }

    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;
    if (drag.mode === "move") {
      const nextPosition = {
        x: clamp(drag.initialPosition.x + (deltaX / drag.cardWidth) * 100, 2, 98),
        y: clamp(drag.initialPosition.y + (deltaY / drag.cardHeight) * 100, 2, 98),
      };
      setPositions((current) => ({ ...current, [drag.layer]: nextPosition }));
      return;
    }

    if (drag.mode === "pan") {
      setPhotoTransform(
        clampPhotoTransform({
          ...drag.initialPhotoTransform,
          x: drag.initialPhotoTransform.x + (deltaX / drag.cardWidth) * 100,
          y: drag.initialPhotoTransform.y + (deltaY / drag.cardHeight) * 100,
        }),
      );
      return;
    }

    const size = clamp(
      drag.initialFontSize + (deltaX / drag.cardWidth) * 1080,
      16,
      90,
    );
    setTextSizes((current) => ({ ...current, [drag.layer]: size }));
  };

  const finishPointerInteraction = (event: ReactPointerEvent<HTMLDivElement>) => {
    photoPointersRef.current.delete(event.pointerId);
    if (pinchRef.current?.pointerIds.includes(event.pointerId)) pinchRef.current = null;
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null;
  };

  return (
    <div className="editor-layout">
      <div className="editor-preview">
        <div
          ref={cardRef}
          className="export-card"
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
            onLayerPointerDown={handleLayerPointerDown}
            eager
          />
        </div>
        {template.photoWindow ? (
          <p className="privacy-note">Your photo stays in this browser and is not uploaded.</p>
        ) : null}
        <DownloadButtons
          cardRef={cardRef}
          template={template}
          onError={setError}
          onDownloaded={() => setShareOrigin(window.location.origin)}
        />
        {shareOrigin ? (
          <ShareButtons
            title={template.title}
            category={template.category}
            id={template.id}
            origin={shareOrigin}
          />
        ) : null}
        <p className="form-error" aria-live="polite">{error}</p>
      </div>
      <form className="editor-fields" onSubmit={(event) => event.preventDefault()}>
        {template.photoWindow ? (
          <>
            <div className="editor-step">
              <span>01</span>
              <div>
                <h2>Upload your photo</h2>
                <p>Choose an image from your device. It stays in this browser.</p>
              </div>
            </div>
            <label>
              Photo (optional)
              <input
                type="file"
                accept="image/*"
                onChange={(event) => handlePhoto(event.target.files?.[0])}
              />
            </label>
            <p className="editor-control-hint">
              Drag the photo in the preview to reposition it. Zoom in to reveal more panning range.
            </p>
            <div className="photo-zoom-controls" role="group" aria-label="Photo zoom">
              <span>Photo zoom</span>
              <button
                type="button"
                aria-label="Zoom photo out"
                disabled={!photoSrc || photoTransform.scale <= 1}
                onClick={() =>
                  setPhotoTransform((current) =>
                    clampPhotoTransform({
                      ...current,
                      scale: clamp(current.scale - 0.1, 1, 3),
                    }),
                  )
                }
              >
                −
              </button>
              <output aria-live="polite">{Math.round(photoTransform.scale * 100)}%</output>
              <button
                type="button"
                aria-label="Zoom photo in"
                disabled={!photoSrc || photoTransform.scale >= 3}
                onClick={() =>
                  setPhotoTransform((current) =>
                    clampPhotoTransform({
                      ...current,
                      scale: clamp(current.scale + 0.1, 1, 3),
                    }),
                  )
                }
              >
                +
              </button>
            </div>
          </>
        ) : null}

        <div className="editor-step">
          <span>{template.photoWindow ? "02" : "01"}</span>
          <div>
            <h2>Write your name and message</h2>
            <p>Choose a text layer in the preview to move or resize it.</p>
          </div>
        </div>
        <label>
          Name
          <input
            type="text"
            maxLength={60}
            value={values.name ?? ""}
            onFocus={() => setActiveLayer("name")}
            onChange={(event) => updateValue("name", event.target.value)}
          />
        </label>
        <label>
          Message
          <textarea
            rows={4}
            maxLength={180}
            value={values.message ?? ""}
            onFocus={() => setActiveLayer("message")}
            onChange={(event) => updateValue("message", event.target.value)}
          />
        </label>
        <label>
          Date (optional)
          <input
            type="text"
            maxLength={32}
            placeholder="Add a date"
            value={values.date ?? ""}
            onFocus={() => setActiveLayer("date")}
            onChange={(event) => updateValue("date", event.target.value)}
          />
        </label>
        {activeLayer !== "photo" ? (
          <label>
            Text size
            <input
              type="range"
              min="16"
              max="90"
              value={textSizes[activeLayer] ?? 34}
              aria-label={`${activeLayer} text size`}
              onChange={(event) =>
                setTextSizes((current) => ({
                  ...current,
                  [activeLayer]: Number(event.target.value),
                }))
              }
            />
          </label>
        ) : null}

        <div className="editor-step">
          <span>{template.photoWindow ? "03" : "02"}</span>
          <div>
            <h2>Download and share</h2>
            <p>Save your finished card as a PNG or JPG, then share it with someone.</p>
          </div>
        </div>
      </form>
    </div>
  );
}
