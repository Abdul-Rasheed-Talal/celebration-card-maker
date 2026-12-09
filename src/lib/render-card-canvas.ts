import { getOverlayBackgroundSrc } from "./photo-window";
import type {
  CardFontStyle,
  CardLayerKey,
  CardTemplate,
  CardTextKey,
  LayerPosition,
  PhotoTransform,
  PhotoWindow,
} from "./types";

export type ExportPresetId =
  | "mobile-story"
  | "mobile-share"
  | "classic-hd"
  | "tablet-ipad"
  | "square-social"
  | "desktop-hd"
  | "print-4k";

export type ExportPreset = {
  id: ExportPresetId;
  label: string;
  shortLabel: string;
  deviceGroup: "Mobile" | "Standard" | "Tablet" | "Desktop" | "Print";
  width: number;
  height: number;
  aspectLabel: string;
  hint: string;
};

export const EXPORT_PRESETS: ExportPreset[] = [
  {
    id: "mobile-share",
    label: "Mobile Share HD",
    shortLabel: "Mobile HD",
    deviceGroup: "Mobile",
    width: 1080,
    height: 1440,
    aspectLabel: "3:4",
    hint: "WhatsApp, Messages & all phones",
  },
  {
    id: "mobile-story",
    label: "Mobile Full-Screen Story",
    shortLabel: "Phone Story",
    deviceGroup: "Mobile",
    width: 1080,
    height: 1920,
    aspectLabel: "9:16",
    hint: "WhatsApp Status, Reels, Stories & wallpaper",
  },
  {
    id: "classic-hd",
    label: "Classic HD Card",
    shortLabel: "Classic HD",
    deviceGroup: "Standard",
    width: 1440,
    height: 1920,
    aspectLabel: "3:4",
    hint: "Crisp universal HD for any device",
  },
  {
    id: "tablet-ipad",
    label: "Tablet / iPad HD",
    shortLabel: "Tablet",
    deviceGroup: "Tablet",
    width: 1536,
    height: 2048,
    aspectLabel: "3:4",
    hint: "iPad, Galaxy Tab & large tablets",
  },
  {
    id: "square-social",
    label: "Square Social Post",
    shortLabel: "Square 1:1",
    deviceGroup: "Standard",
    width: 1440,
    height: 1440,
    aspectLabel: "1:1",
    hint: "Instagram, Facebook & profile posts",
  },
  {
    id: "desktop-hd",
    label: "Laptop & Desktop Full HD",
    shortLabel: "Desktop 16:9",
    deviceGroup: "Desktop",
    width: 1920,
    height: 1080,
    aspectLabel: "16:9",
    hint: "Widescreen laptops, monitors & email headers",
  },
  {
    id: "print-4k",
    label: "Ultra HD / 4K Print",
    shortLabel: "4K Print",
    deviceGroup: "Print",
    width: 2160,
    height: 2880,
    aspectLabel: "3:4",
    hint: "Razor-sharp 300 DPI home & studio printing",
  },
];

export type CardExportState = {
  template: CardTemplate;
  values: Partial<Record<CardTextKey, string>>;
  positions: Partial<Record<CardLayerKey, LayerPosition>>;
  photoSrc?: string;
  photoTransform: PhotoTransform;
  textSizes: Partial<Record<CardTextKey, number>>;
  textColors: Partial<Record<CardTextKey, string>>;
  fontStyle: CardFontStyle;
};

// In-memory decoded image cache so repeated exports / preset switches are near-instant
const decodedImageCache = new Map<string, Promise<HTMLImageElement>>();

function loadImage(src: string): Promise<HTMLImageElement> {
  // Only cache static template URLs (not transient user data URLs)
  const cacheable = !src.startsWith("data:") && !src.startsWith("blob:");
  if (cacheable) {
    const cached = decodedImageCache.get(src);
    if (cached) return cached;
  }

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    if (cacheable) {
      img.crossOrigin = "anonymous";
    }
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => {
      if (cacheable) decodedImageCache.delete(src);
      reject(new Error(`Failed to load image: ${src}`));
    };
    img.src = src;
  });

  if (cacheable) {
    decodedImageCache.set(src, promise);
  }
  return promise;
}

/**
 * Silently warms the template overlay image in RAM as soon as the editor mounts
 * so clicking Download responds immediately.
 */
export function preloadCardArtwork(template: CardTemplate): void {
  if (typeof window === "undefined") return;
  const src = template.photoWindow
    ? getOverlayBackgroundSrc(template.background)
    : template.background;
  void loadImage(src).catch(() => {});
}

function tracePhotoWindowPath(
  ctx: CanvasRenderingContext2D,
  win: PhotoWindow,
  canvasW: number,
  canvasH: number,
) {
  const bleed = 0.35;
  const x = (Math.max(0, win.x - bleed) / 100) * canvasW;
  const y = (Math.max(0, win.y - bleed) / 100) * canvasH;
  const w = (Math.min(100, win.width + bleed * 2) / 100) * canvasW;
  const h = (Math.min(100, win.height + bleed * 2) / 100) * canvasH;
  const cx = x + w / 2;
  const cy = y + h / 2;

  ctx.beginPath();
  switch (win.shape) {
    case "circle": {
      const r = Math.min(w, h) / 2;
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      break;
    }
    case "oval": {
      ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
      break;
    }
    case "arch": {
      const r = Math.min(w / 2, h);
      ctx.moveTo(x, y + h);
      ctx.lineTo(x, y + r);
      ctx.arc(x + w / 2, y + r, r, Math.PI, 0, false);
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
      break;
    }
    case "diamond": {
      ctx.moveTo(cx, y);
      ctx.lineTo(x + w, cy);
      ctx.lineTo(cx, y + h);
      ctx.lineTo(x, cy);
      ctx.closePath();
      break;
    }
    case "star": {
      for (let i = 0; i < 10; i += 1) {
        const angle = -Math.PI / 2 + (i * Math.PI) / 5;
        const factor = i % 2 === 0 ? 0.5 : 0.22;
        const px = cx + Math.cos(angle) * w * factor;
        const py = cy + Math.sin(angle) * h * factor;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    }
    default: {
      const rx = Math.min(w, h) * ((win.radius ?? 5) / 100);
      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(x, y, w, h, rx);
      } else {
        ctx.rect(x, y, w, h);
      }
      break;
    }
  }
  return { x, y, w, h, cx, cy };
}

function resolveCanvasFont(
  defaultFont: string,
  key: CardTextKey,
  fontStyle: CardFontStyle,
): { family: string; weight: number } {
  const styles = typeof document !== "undefined" ? getComputedStyle(document.body) : null;
  const playfair = styles?.getPropertyValue("--font-playfair").trim() || "Georgia, serif";
  const inter = styles?.getPropertyValue("--font-inter").trim() || "system-ui, sans-serif";
  const script = styles?.getPropertyValue("--font-script").trim() || playfair;

  const isHeading = key === "title" || key === "name";
  const isDetail = key === "date" || key === "venue";

  if (fontStyle === "script" && isHeading) {
    return { family: `${script}, ${playfair}, Georgia, serif`, weight: 400 };
  }
  if (fontStyle === "modern") {
    return { family: `${inter}, system-ui, sans-serif`, weight: isHeading ? 700 : isDetail ? 600 : 400 };
  }
  if (fontStyle === "classic") {
    return {
      family: isHeading ? `${playfair}, Georgia, serif` : `${inter}, system-ui, sans-serif`,
      weight: isHeading ? 700 : isDetail ? 600 : 400,
    };
  }
  return {
    family:
      defaultFont === "Playfair Display"
        ? `${playfair}, Georgia, serif`
        : `${inter}, system-ui, sans-serif`,
    weight: isHeading ? 700 : isDetail ? 600 : 400,
  };
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const paragraphs = text.split(/\r?\n/);
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }

    let current = words[0];
    for (let i = 1; i < words.length; i += 1) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }

  return lines;
}

async function drawNativeCardCanvas(
  state: CardExportState,
  width: number,
  height: number,
): Promise<HTMLCanvasElement> {
  const {
    template,
    values,
    positions,
    photoSrc,
    photoTransform,
    textSizes,
    textColors,
    fontStyle,
  } = state;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context is not available in this browser.");
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  ctx.fillStyle = "#FAF8F3";
  ctx.fillRect(0, 0, width, height);

  const artworkSrc = template.photoWindow
    ? getOverlayBackgroundSrc(template.background)
    : template.background;

  // Load user photo and card artwork in parallel for faster export
  const [photoImg, artworkImg] = await Promise.all([
    template.photoWindow && photoSrc ? loadImage(photoSrc) : Promise.resolve(null),
    loadImage(artworkSrc),
  ]);

  // 1. User Photo clipped precisely to photoWindow
  if (template.photoWindow) {
    ctx.save();
    const box = tracePhotoWindowPath(ctx, template.photoWindow, width, height);
    ctx.clip();

    ctx.fillStyle = "#ECE8DF";
    ctx.fillRect(box.x, box.y, box.w, box.h);

    if (photoImg) {
      const iw = photoImg.naturalWidth;
      const ih = photoImg.naturalHeight;
      const fitMode = photoTransform.fit ?? "cover";
      const focalY = (photoTransform.focalY ?? 32) / 100;
      const rotateRad = ((photoTransform.rotate ?? 0) * Math.PI) / 180;
      const userScale = photoTransform.scale || 1;
      const panX = ((photoTransform.x || 0) / 100) * box.w;
      const panY = ((photoTransform.y || 0) / 100) * box.h;

      if (fitMode === "contain") {
        ctx.save();
        const coverScale = Math.max(box.w / iw, box.h / ih) * 1.15;
        const bw = iw * coverScale;
        const bh = ih * coverScale;
        ctx.filter = "blur(28px) brightness(0.92)";
        ctx.globalAlpha = 0.72;
        ctx.drawImage(photoImg, box.cx - bw / 2, box.cy - bh / 2, bw, bh);
        ctx.restore();
      }

      const baseScale =
        fitMode === "contain"
          ? Math.min(box.w / iw, box.h / ih)
          : Math.max(box.w / iw, box.h / ih);
      const dw = iw * baseScale;
      const dh = ih * baseScale;

      const offsetX = (box.w - dw) * 0.5;
      const offsetY = (box.h - dh) * focalY;
      const drawX = box.x + offsetX;
      const drawY = box.y + offsetY;

      ctx.save();
      ctx.translate(box.cx + panX, box.cy + panY);
      ctx.scale(userScale, userScale);
      ctx.rotate(rotateRad);
      ctx.drawImage(photoImg, drawX - box.cx, drawY - box.cy, dw, dh);
      ctx.restore();
    }

    ctx.restore();
  }

  // 2. Crisp frame overlay / full card artwork
  ctx.drawImage(artworkImg, 0, 0, width, height);

  // 3. Sharp typography matching CardRenderer.tsx proportions
  const isDarkCard = template.texts.some(
    (t) => t.color.toUpperCase().startsWith("#FF") || t.color.toUpperCase().startsWith("#F"),
  );

  for (const text of template.texts) {
    const content = (values[text.key] ?? text.default ?? "").trim();
    if (!content) continue;

    const pos = positions[text.key] ?? { x: text.x, y: text.y };
    const baseSize = textSizes[text.key] ?? text.size;
    const scriptBoost =
      fontStyle === "script" && (text.key === "title" || text.key === "name") ? 1.18 : 1;
    const fontSizePx = ((baseSize * scriptBoost) / 9.2 / 100) * width;
    const { family, weight } = resolveCanvasFont(text.font, text.key, fontStyle);

    const isLandscapeCard = template.width > template.height;
    const maxWidthPct = isLandscapeCard
      ? 0.42
      : text.key === "title"
        ? 0.86
        : text.key === "name"
          ? 0.82
          : text.key === "message" || text.key === "venue"
            ? 0.78
            : 0.76;
    const lineHeightFactor = text.key === "message" ? 1.38 : 1.24;

    ctx.save();
    ctx.font = `${weight} ${fontSizePx}px ${family}`;
    ctx.fillStyle = textColors[text.key] ?? text.color;
    ctx.textAlign = text.align;
    ctx.textBaseline = "top";
    if (text.key === "date" || text.key === "rsvp") {
      ctx.globalAlpha = 0.92;
    }
    if (isDarkCard) {
      ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
      ctx.shadowBlur = Math.round(width * 0.005);
      ctx.shadowOffsetY = Math.round(width * 0.0015);
    }

    const lines = wrapText(ctx, content, width * maxWidthPct);
    const startX = (pos.x / 100) * width;
    const startY = (pos.y / 100) * height;
    const lineStep = fontSizePx * lineHeightFactor;

    lines.forEach((line, index) => {
      ctx.fillText(line, startX, startY + index * lineStep);
    });

    ctx.restore();
  }

  return canvas;
}

/**
 * Renders the finished greeting card at any target device resolution
 * (Mobile 9:16 Story, Mobile 3:4 Share, Classic HD, Tablet/iPad, Square 1:1,
 * Laptop/Desktop 16:9, or 4K Print).
 */
export async function renderCardToBlob(
  state: CardExportState,
  format: "png" | "jpg",
  presetId: ExportPresetId = "classic-hd",
): Promise<Blob> {
  if (typeof document !== "undefined" && "fonts" in document) {
    await document.fonts.ready;
  }

  const preset =
    EXPORT_PRESETS.find((item) => item.id === presetId) ?? EXPORT_PRESETS[2];
  const cardRatio = state.template.width / state.template.height;
  const targetRatio = preset.width / preset.height;
  const sameAspect = Math.abs(cardRatio - targetRatio) < 0.02;

  let outputCanvas: HTMLCanvasElement;

  if (sameAspect) {
    // Full-bleed native render at exact requested resolution (3:4 mobile, tablet, HD, or 4K print)
    outputCanvas = await drawNativeCardCanvas(state, preset.width, preset.height);
  } else {
    // Studio-framed render for 9:16 Phone Stories, 1:1 Square, and 16:9 Laptop/Desktop screens
    const internalH = Math.max(1440, Math.round(preset.height * 0.9));
    const internalW = Math.round(internalH * cardRatio);
    const cardCanvas = await drawNativeCardCanvas(state, internalW, internalH);

    outputCanvas = document.createElement("canvas");
    outputCanvas.width = preset.width;
    outputCanvas.height = preset.height;
    const ctx = outputCanvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context is not available in this browser.");
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    // 1. Harmonised blurred studio backdrop derived directly from the card's own colours
    ctx.save();
    const bgScale = Math.max(
      preset.width / cardCanvas.width,
      preset.height / cardCanvas.height,
    ) * 1.18;
    const bgW = cardCanvas.width * bgScale;
    const bgH = cardCanvas.height * bgScale;
    ctx.filter = "blur(46px) saturate(1.08) brightness(0.92)";
    ctx.drawImage(
      cardCanvas,
      (preset.width - bgW) / 2,
      (preset.height - bgH) / 2,
      bgW,
      bgH,
    );
    ctx.restore();

    // Subtle soft ambient overlay so the centered card pops cleanly
    const veil = ctx.createRadialGradient(
      preset.width / 2,
      preset.height / 2,
      Math.min(preset.width, preset.height) * 0.15,
      preset.width / 2,
      preset.height / 2,
      Math.max(preset.width, preset.height) * 0.72,
    );
    veil.addColorStop(0, "rgba(255, 253, 248, 0.12)");
    veil.addColorStop(1, "rgba(18, 28, 25, 0.28)");
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, preset.width, preset.height);

    // 2. Center the razor-sharp card cleanly with balanced padding & realistic shadow
    const padRatio = targetRatio < 1 ? 0.055 : 0.065;
    const availW = preset.width * (1 - padRatio * 2);
    const availH = preset.height * (1 - padRatio * 2);
    const fitScale = Math.min(availW / cardCanvas.width, availH / cardCanvas.height);
    const drawW = Math.round(cardCanvas.width * fitScale);
    const drawH = Math.round(cardCanvas.height * fitScale);
    const drawX = Math.round((preset.width - drawW) / 2);
    const drawY = Math.round((preset.height - drawH) / 2);
    const cornerRadius = Math.round(Math.min(drawW, drawH) * 0.022);

    ctx.save();
    ctx.shadowColor = "rgba(10, 18, 16, 0.34)";
    ctx.shadowBlur = Math.round(Math.min(preset.width, preset.height) * 0.045);
    ctx.shadowOffsetY = Math.round(Math.min(preset.width, preset.height) * 0.014);
    ctx.fillStyle = "#FAF8F3";
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(drawX, drawY, drawW, drawH, cornerRadius);
    } else {
      ctx.rect(drawX, drawY, drawW, drawH);
    }
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(drawX, drawY, drawW, drawH, cornerRadius);
    } else {
      ctx.rect(drawX, drawY, drawW, drawH);
    }
    ctx.clip();
    ctx.drawImage(cardCanvas, drawX, drawY, drawW, drawH);
    ctx.restore();
  }

  const mime = format === "png" ? "image/png" : "image/jpeg";
  const quality = format === "jpg" ? 0.95 : undefined;

  const blob = await new Promise<Blob | null>((resolve) => {
    outputCanvas.toBlob(resolve, mime, quality);
  });
  if (!blob) {
    throw new Error(`Could not encode ${format.toUpperCase()} image.`);
  }
  return blob;
}
