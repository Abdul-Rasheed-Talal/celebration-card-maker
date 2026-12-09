import type { CSSProperties } from "react";
import type { PhotoWindow } from "./types";

export function getOverlayBackgroundSrc(background: string): string {
  return background.replace(/\.[^./]+$/, "-overlay.webp");
}

/**
 * Returns exact CSS positioning and clipping styles so an uploaded photo
 * is sized and cropped directly to the card's photoWindow bounds rather than
 * the full card canvas.
 */
export function getPhotoWindowStyle(photoWindow: PhotoWindow): CSSProperties {
  // Slight 0.35% bleed under the overlay frame avoids any subpixel hairline gaps on zoom
  const bleed = 0.35;
  const base: CSSProperties = {
    left: `${Math.max(0, photoWindow.x - bleed)}%`,
    top: `${Math.max(0, photoWindow.y - bleed)}%`,
    width: `${Math.min(100, photoWindow.width + bleed * 2)}%`,
    height: `${Math.min(100, photoWindow.height + bleed * 2)}%`,
  };

  switch (photoWindow.shape) {
    case "circle":
    case "oval":
      return { ...base, borderRadius: "50%" };
    case "arch":
      return { ...base, borderRadius: "9999px 9999px 0 0" };
    case "rounded-rect": {
      const r = photoWindow.radius ?? 5;
      return { ...base, borderRadius: `${r}%` };
    }
    case "diamond":
      return { ...base, clipPath: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)" };
    case "star":
      return {
        ...base,
        clipPath:
          "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)",
      };
    case "heart":
      return { ...base, borderRadius: "16%" };
    default:
      return base;
  }
}
