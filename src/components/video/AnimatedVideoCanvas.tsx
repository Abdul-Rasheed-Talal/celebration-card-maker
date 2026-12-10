"use client";

import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import { createRecordingAudioTrack, scheduleBuiltInTrack } from "@/lib/video-audio-engine";
import {
  REEL_FILTERS,
  type ReelAudioConfig,
  type ReelCameraFx,
  type ReelEffectOverlay,
  type ReelFilter,
  type ReelTransition,
  type SlideMotion,
  type VideoAspect,
  type VideoSlide,
} from "@/lib/video-reel-types";
import type { VideoMelody, VideoTemplate } from "@/lib/video-templates";

export type { VideoAspect };

export type AnimatedVideoHandle = {
  recordVideo: (durationOrAudio?: number | ReelAudioConfig) => Promise<Blob>;
  replay: () => void;
  seekTo: (timeSec: number) => void;
};

type Props = {
  template: VideoTemplate;
  // Multi-slide CapCut studio props
  slides?: VideoSlide[];
  transition?: ReelTransition;
  filter?: ReelFilter;
  cameraFx?: ReelCameraFx;
  particleEffect?: ReelEffectOverlay;
  from?: string;
  aspect?: VideoAspect;
  fontStyle?: "classic" | "script" | "modern";
  paused?: boolean;
  onTimeUpdate?: (timeSec: number, slideIndex: number, totalSec: number) => void;
  className?: string;
  // Backward-compatible single-slide props (used by /watch share viewer)
  headline?: string;
  name?: string;
  message?: string;
  photoSrc?: string;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  color: string;
  phase: number;
};

const DIMENSIONS: Record<VideoAspect, { w: number; h: number }> = {
  portrait: { w: 720, h: 1280 },
  square: { w: 900, h: 900 },
  landscape: { w: 1280, h: 720 },
};

const TRANSITION_SEC = 0.65;

/**
 * Legacy helper exported for WatchVideoCard compatibility.
 */
export function playCardMelody(melody: VideoMelody): () => void {
  if (typeof window === "undefined") return () => {};
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return () => {};
  const ctx = new AudioCtx();
  scheduleBuiltInTrack(ctx, ctx.destination, melody, 7, 0.75);
  return () => {
    void ctx.close().catch(() => {});
  };
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let line = words[0];
  for (let i = 1; i < words.length; i += 1) {
    const test = `${line} ${words[i]}`;
    if (ctx.measureText(test).width <= maxW) {
      line = test;
    } else {
      lines.push(line);
      line = words[i];
    }
  }
  lines.push(line);
  return lines;
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.rect(x, y, w, h);
  }
}

function drawKenBurnsPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  progress: number,
  motion: SlideMotion,
  slotOffset = 0,
  borderColor?: string,
) {
  if (!img.naturalWidth || !img.naturalHeight) return;
  const p = Math.max(0, Math.min(1, progress));

  let scale = 1.06;
  let panX = 0;
  let panY = 0;

  if (motion === "zoom-in") {
    scale = 1.02 + p * 0.14;
  } else if (motion === "zoom-out") {
    scale = 1.16 - p * 0.14;
  } else if (motion === "pan-left") {
    scale = 1.14;
    panX = (0.5 - p) * w * 0.1;
  } else if (motion === "pan-right") {
    scale = 1.14;
    panX = (p - 0.5) * w * 0.1;
  } else {
    // smooth drift
    scale = 1.08 + Math.sin((p + slotOffset) * Math.PI) * 0.06;
    panX = Math.sin((p + slotOffset) * Math.PI * 1.2) * w * 0.04;
    panY = Math.cos((p + slotOffset) * Math.PI) * h * 0.03;
  }

  ctx.save();
  drawRoundedRectPath(ctx, x, y, w, h, radius);
  ctx.clip();

  const cover = Math.max(w / img.naturalWidth, h / img.naturalHeight) * scale;
  const dw = img.naturalWidth * cover;
  const dh = img.naturalHeight * cover;
  const dx = x + (w - dw) / 2 + panX;
  const dy = y + (h - dh) / 2 + panY;
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();

  if (borderColor) {
    ctx.save();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 4;
    drawRoundedRectPath(ctx, x, y, w, h, radius);
    ctx.stroke();
    ctx.restore();
  }
}

function drawPhotoPlaceholder(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  accent: string,
) {
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.strokeStyle = `${accent}66`;
  ctx.lineWidth = 2.5;
  drawRoundedRectPath(ctx, x, y, w, h, radius);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

const AnimatedVideoCanvas = forwardRef<AnimatedVideoHandle, Props>(function AnimatedVideoCanvas(
  {
    template,
    slides: slidesProp,
    transition = "zoom-blur",
    filter = "none",
    cameraFx = "light-leak",
    particleEffect,
    from = "",
    aspect = "portrait",
    fontStyle = "classic",
    paused = false,
    onTimeUpdate,
    className = "",
    headline = "",
    name = "",
    message = "",
    photoSrc,
  },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const offA = useRef<HTMLCanvasElement | null>(null);
  const offB = useRef<HTMLCanvasElement | null>(null);

  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const timelinePosRef = useRef<number>(0);
  const lastFrameNowRef = useRef<number>(0);
  const lastUiReportRef = useRef<number>(0);
  const onTimeUpdateRef = useRef(onTimeUpdate);
  onTimeUpdateRef.current = onTimeUpdate;

  // Fallback single slide if called in legacy mode (e.g. WatchVideoCard)
  const slides = useMemo<VideoSlide[]>(() => {
    if (slidesProp && slidesProp.length > 0) return slidesProp;
    return [
      {
        id: "single",
        photos: photoSrc ? [photoSrc] : [],
        layout: photoSrc ? "framed" : "text-only",
        headline: headline || template.defaultHeadline,
        subtext: [name, message].filter(Boolean).join(" — "),
        durationSec: 6.0,
        motion: "zoom-in",
      },
    ];
  }, [slidesProp, photoSrc, headline, name, message, template.defaultHeadline]);

  const totalDurationSec = useMemo(
    () => Math.max(1.5, slides.reduce((sum, s) => sum + Math.max(1.2, s.durationSec), 0)),
    [slides],
  );

  const activeEffect: ReelEffectOverlay = particleEffect ?? template.effect;

  // Preload & cache all unique slide photo URLs
  const allPhotoUrlsKey = useMemo(
    () => Array.from(new Set(slides.flatMap((s) => s.photos).filter(Boolean))).join("|"),
    [slides],
  );

  useEffect(() => {
    const urls = allPhotoUrlsKey ? allPhotoUrlsKey.split("|") : [];
    const cache = imageCacheRef.current;
    for (const url of urls) {
      if (cache.has(url)) continue;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        cache.set(url, img);
      };
      img.src = url;
    }
  }, [allPhotoUrlsKey]);

  useImperativeHandle(ref, () => ({
    replay: () => {
      timelinePosRef.current = 0;
      lastFrameNowRef.current = performance.now();
    },
    seekTo: (timeSec: number) => {
      timelinePosRef.current = Math.max(0, Math.min(totalDurationSec, timeSec));
      lastFrameNowRef.current = performance.now();
    },
    recordVideo: async (durationOrAudio?: number | ReelAudioConfig): Promise<Blob> => {
      const canvas = canvasRef.current;
      if (!canvas || typeof canvas.captureStream !== "function" || typeof MediaRecorder === "undefined") {
        throw new Error(
          "Video recording is not supported in this browser. Try Chrome, Edge, or Android Chrome — or share the animated link!",
        );
      }

      const audioConfig: ReelAudioConfig | null =
        typeof durationOrAudio === "object" && durationOrAudio !== null ? durationOrAudio : null;
      const durationMs =
        typeof durationOrAudio === "number"
          ? durationOrAudio
          : Math.round(totalDurationSec * 1000);

      timelinePosRef.current = 0;
      lastFrameNowRef.current = performance.now();

      const videoStream = canvas.captureStream(30);
      let audioCleanup = () => {};

      const combinedStream = new MediaStream();
      videoStream.getVideoTracks().forEach((t) => combinedStream.addTrack(t));

      if (audioConfig) {
        const audioRes = await createRecordingAudioTrack(audioConfig, durationMs / 1000);
        audioCleanup = audioRes.cleanup;
        if (audioRes.track) {
          combinedStream.addTrack(audioRes.track);
        }
      }

      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus")
          ? "video/webm;codecs=vp8,opus"
          : MediaRecorder.isTypeSupported("video/webm")
            ? "video/webm"
            : "";

      const recorder = mimeType
        ? new MediaRecorder(combinedStream, { mimeType, videoBitsPerSecond: 4_500_000 })
        : new MediaRecorder(combinedStream);

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      const stopped = new Promise<Blob>((resolve, reject) => {
        recorder.onstop = () => {
          combinedStream.getTracks().forEach((t) => t.stop());
          videoStream.getTracks().forEach((t) => t.stop());
          audioCleanup();
          resolve(new Blob(chunks, { type: recorder.mimeType || "video/webm" }));
        };
        recorder.onerror = () => {
          audioCleanup();
          reject(new Error("Video recording failed."));
        };
      });

      recorder.start(200);
      window.setTimeout(() => {
        if (recorder.state !== "inactive") recorder.stop();
      }, durationMs + 150);

      return stopped;
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { w, h } = DIMENSIONS[aspect];
    canvas.width = w;
    canvas.height = h;

    if (!offA.current) offA.current = document.createElement("canvas");
    if (!offB.current) offB.current = document.createElement("canvas");
    offA.current.width = w;
    offA.current.height = h;
    offB.current.width = w;
    offB.current.height = h;
    const ctxA = offA.current.getContext("2d");
    const ctxB = offB.current.getContext("2d");
    if (!ctxA || !ctxB) return;

    const filterCss = REEL_FILTERS.find((f) => f.id === filter)?.css ?? "none";

    const palette = [
      template.accent,
      template.accentSecondary,
      "#FFF4D6",
      "#E87A5D",
      "#FFFFFF",
    ];
    const pCount =
      activeEffect === "balloons"
        ? 14
        : activeEffect === "snow" || activeEffect === "confetti"
          ? 52
          : 34;

    const particles: Particle[] = Array.from({ length: pCount }, (_, idx) => ({
      x: (idx * 197.3) % w,
      y: (idx * 131.7) % h,
      vx: ((idx % 7) - 3) * 0.42,
      vy:
        activeEffect === "lanterns" || activeEffect === "hearts" || activeEffect === "balloons"
          ? -(0.75 + (idx % 5) * 0.32)
          : 0.95 + (idx % 6) * 0.38,
      size: activeEffect === "balloons" ? 26 + (idx % 4) * 7 : 6 + (idx % 8) * 1.9,
      angle: (idx * 0.7) % (Math.PI * 2),
      spin: ((idx % 5) - 2) * 0.028,
      color: palette[idx % palette.length],
      phase: idx * 0.65,
    }));

    const styles = getComputedStyle(document.body);
    const playfair = styles.getPropertyValue("--font-playfair").trim() || "Georgia, serif";
    const inter = styles.getPropertyValue("--font-inter").trim() || "system-ui, sans-serif";
    const script = styles.getPropertyValue("--font-script").trim() || playfair;

    const headingFamily =
      fontStyle === "script"
        ? `${script}, ${playfair}, Georgia, serif`
        : fontStyle === "modern"
          ? `${inter}, system-ui, sans-serif`
          : `${playfair}, Georgia, serif`;
    const bodyFamily = `${inter}, system-ui, sans-serif`;
    const scaleUnit = Math.min(w, h);
    const scriptBoost = fontStyle === "script" ? 1.2 : 1;
    const headWeight = fontStyle === "script" ? 400 : 700;

    // Precompute slide time intervals
    const intervals: { start: number; end: number; dur: number }[] = [];
    let acc = 0;
    for (const s of slides) {
      const dur = Math.max(1.2, s.durationSec);
      intervals.push({ start: acc, end: acc + dur, dur });
      acc += dur;
    }

    const getImg = (url?: string): HTMLImageElement | null => {
      if (!url) return null;
      return imageCacheRef.current.get(url) ?? null;
    };

    const drawStar = (c: CanvasRenderingContext2D, cx: number, cy: number, r: number) => {
      c.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const a = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r : r * 0.35;
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
      c.fill();
    };

    const drawHeart = (c: CanvasRenderingContext2D, cx: number, cy: number, s: number) => {
      c.beginPath();
      c.moveTo(cx, cy + s * 0.35);
      c.bezierCurveTo(cx - s, cy - s * 0.4, cx - s * 0.55, cy - s * 1.15, cx, cy - s * 0.45);
      c.bezierCurveTo(cx + s * 0.55, cy - s * 1.15, cx + s, cy - s * 0.4, cx, cy + s * 0.35);
      c.fill();
    };

    const drawGlossyBalloon = (c: CanvasRenderingContext2D, r: number, color: string) => {
      const ry = r * 1.24;
      // Wavy string
      c.strokeStyle = "rgba(255,244,214,0.65)";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, ry + 4);
      c.quadraticCurveTo(-8, ry + r * 0.9, 5, ry + r * 1.8);
      c.stroke();
      // Knot
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(-5, ry + 4);
      c.lineTo(5, ry + 4);
      c.lineTo(0, ry - 2);
      c.closePath();
      c.fill();
      // Body
      c.beginPath();
      c.ellipse(0, 0, r, ry, 0, 0, Math.PI * 2);
      c.fill();
      // Specular shine
      c.fillStyle = "rgba(255,255,255,0.42)";
      c.beginPath();
      c.ellipse(-r * 0.32, -ry * 0.28, r * 0.2, ry * 0.32, -0.35, 0, Math.PI * 2);
      c.fill();
    };

    /**
     * Renders a single slide cleanly onto target offscreen context `c`
     */
    const renderSlideToContext = (
      c: CanvasRenderingContext2D,
      slide: VideoSlide,
      localSec: number,
      slideDur: number,
      globalSec: number,
    ) => {
      const progress = Math.max(0, Math.min(1, localSec / slideDur));
      const isLandscape = aspect === "landscape";

      // 1. Rich occasion gradient backdrop
      const grad = c.createLinearGradient(0, 0, w * 0.3, h);
      grad.addColorStop(0, template.bgTop);
      grad.addColorStop(1, template.bgBottom);
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);

      // Ambient breathing glow
      const glowX = w * (0.5 + Math.sin(globalSec * 0.5) * 0.14);
      const glowY = h * (0.34 + Math.cos(globalSec * 0.4) * 0.08);
      const glow = c.createRadialGradient(glowX, glowY, 10, glowX, glowY, Math.max(w, h) * 0.56);
      glow.addColorStop(0, `${template.accent}33`);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = glow;
      c.fillRect(0, 0, w, h);

      // Apply selected color grade filter to photos
      c.save();
      c.filter = filterCss;

      const pad = Math.round(Math.min(w, h) * 0.055);
      const gap = Math.round(Math.min(w, h) * 0.022);
      const img0 = getImg(slide.photos[0]);
      const img1 = getImg(slide.photos[1] ?? slide.photos[0]);
      const img2 = getImg(slide.photos[2] ?? slide.photos[0]);
      const img3 = getImg(slide.photos[3] ?? slide.photos[1] ?? slide.photos[0]);

      if (slide.layout === "full") {
        if (img0) {
          drawKenBurnsPhoto(c, img0, 0, 0, w, h, 0, progress, slide.motion);
        }
        c.restore();
        // Cinema legibility vignette for full-bleed photos
        const vig = c.createLinearGradient(0, h * 0.45, 0, h);
        vig.addColorStop(0, "rgba(8, 14, 14, 0)");
        vig.addColorStop(0.58, "rgba(8, 14, 14, 0.58)");
        vig.addColorStop(1, "rgba(8, 14, 14, 0.88)");
        c.fillStyle = vig;
        c.fillRect(0, h * 0.45, w, h * 0.55);
      } else if (slide.layout === "framed") {
        const fw = isLandscape ? w * 0.46 : w - pad * 2.4;
        const fh = isLandscape ? h - pad * 2.6 : h * 0.54;
        const fx = isLandscape ? pad * 1.2 : (w - fw) / 2;
        const fy = isLandscape ? (h - fh) / 2 : pad * 1.45;
        if (img0) {
          drawKenBurnsPhoto(c, img0, fx, fy, fw, fh, 26, progress, slide.motion, 0, template.accent);
        } else {
          drawPhotoPlaceholder(c, fx, fy, fw, fh, 26, template.accent);
        }
        c.restore();
      } else if (slide.layout === "split-v") {
        const areaTop = pad * 1.3;
        const areaH = h * (isLandscape ? 0.66 : 0.62);
        const slotW = (w - pad * 2 - gap) / 2;
        if (img0) {
          drawKenBurnsPhoto(c, img0, pad, areaTop, slotW, areaH, 20, progress, "zoom-in", 0, template.accent);
        } else {
          drawPhotoPlaceholder(c, pad, areaTop, slotW, areaH, 20, template.accent);
        }
        if (img1) {
          drawKenBurnsPhoto(c, img1, pad + slotW + gap, areaTop, slotW, areaH, 20, progress, "zoom-out", 0.35, template.accent);
        } else {
          drawPhotoPlaceholder(c, pad + slotW + gap, areaTop, slotW, areaH, 20, template.accent);
        }
        c.restore();
      } else if (slide.layout === "split-h") {
        const areaTop = pad * 1.2;
        const totalH = h * 0.65;
        const slotH = (totalH - gap) / 2;
        const slotW = w - pad * 2;
        if (img0) {
          drawKenBurnsPhoto(c, img0, pad, areaTop, slotW, slotH, 20, progress, "pan-right", 0, template.accent);
        } else {
          drawPhotoPlaceholder(c, pad, areaTop, slotW, slotH, 20, template.accent);
        }
        if (img1) {
          drawKenBurnsPhoto(c, img1, pad, areaTop + slotH + gap, slotW, slotH, 20, progress, "pan-left", 0.4, template.accent);
        } else {
          drawPhotoPlaceholder(c, pad, areaTop + slotH + gap, slotW, slotH, 20, template.accent);
        }
        c.restore();
      } else if (slide.layout === "collage-3") {
        const areaTop = pad * 1.2;
        const totalW = w - pad * 2;
        const totalH = h * 0.64;
        const topH = totalH * 0.56;
        const botH = totalH - topH - gap;
        const halfW = (totalW - gap) / 2;
        if (img0) {
          drawKenBurnsPhoto(c, img0, pad, areaTop, totalW, topH, 20, progress, "zoom-in", 0, template.accent);
        } else {
          drawPhotoPlaceholder(c, pad, areaTop, totalW, topH, 20, template.accent);
        }
        if (img1) {
          drawKenBurnsPhoto(c, img1, pad, areaTop + topH + gap, halfW, botH, 18, progress, "drift", 0.25, template.accent);
        } else {
          drawPhotoPlaceholder(c, pad, areaTop + topH + gap, halfW, botH, 18, template.accent);
        }
        if (img2) {
          drawKenBurnsPhoto(c, img2, pad + halfW + gap, areaTop + topH + gap, halfW, botH, 18, progress, "zoom-out", 0.5, template.accent);
        } else {
          drawPhotoPlaceholder(c, pad + halfW + gap, areaTop + topH + gap, halfW, botH, 18, template.accent);
        }
        c.restore();
      } else if (slide.layout === "grid-4") {
        const areaTop = pad * 1.2;
        const totalW = w - pad * 2;
        const totalH = h * 0.64;
        const cellW = (totalW - gap) / 2;
        const cellH = (totalH - gap) / 2;
        const gridImgs = [img0, img1, img2, img3];
        const motions: SlideMotion[] = ["zoom-in", "pan-left", "pan-right", "zoom-out"];
        gridImgs.forEach((im, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          const cx = pad + col * (cellW + gap);
          const cy = areaTop + row * (cellH + gap);
          if (im) {
            drawKenBurnsPhoto(c, im, cx, cy, cellW, cellH, 18, progress, motions[idx], idx * 0.2, template.accent);
          } else {
            drawPhotoPlaceholder(c, cx, cy, cellW, cellH, 18, template.accent);
          }
        });
        c.restore();
      } else {
        c.restore();
        // Text & Art card surface + animated crest
        const cardPadX = Math.round(w * 0.08);
        const cardPadY = Math.round(h * 0.1);
        c.save();
        c.fillStyle = template.cardSurface;
        c.strokeStyle = `${template.accent}66`;
        c.lineWidth = 2;
        drawRoundedRectPath(c, cardPadX, cardPadY, w - cardPadX * 2, h - cardPadY * 2, 24);
        c.fill();
        c.stroke();
        c.restore();

        const crestR = Math.min(w, h) * 0.072;
        const floatY = Math.sin(globalSec * 2) * 5;
        c.save();
        c.translate(w / 2, h * 0.27 + floatY);
        c.strokeStyle = template.accent;
        c.lineWidth = 2.4;
        c.beginPath();
        c.arc(0, 0, crestR, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = template.accent;
        drawStar(c, 0, 0, crestR * 0.56);
        c.restore();
      }

      // Subtle outer hairline border on non-full layouts
      if (slide.layout !== "full") {
        const m = Math.round(Math.min(w, h) * 0.028);
        c.save();
        c.strokeStyle = template.accent;
        c.globalAlpha = 0.45;
        c.lineWidth = 2;
        drawRoundedRectPath(c, m, m, w - m * 2, h - m * 2, 18);
        c.stroke();
        c.restore();
      }

      // 2. Kinetic Typography Reveal
      const pHead = easeOutCubic(localSec / 0.55);
      const pSub = easeOutCubic((localSec - 0.22) / 0.6);

      const isSideText = isLandscape && slide.layout === "framed";
      const textCx = isSideText ? w * 0.74 : w / 2;
      const textMaxW = isSideText ? w * 0.42 : w * 0.84;

      const headY =
        slide.layout === "text-only"
          ? h * 0.46
          : isSideText
            ? h * 0.36
            : slide.layout === "full"
              ? h * 0.74
              : h * 0.76;
      const subY = headY + scaleUnit * 0.088;

      const headColor = slide.layout === "full" ? "#FFFFFF" : template.textPrimary;
      const subColor = slide.layout === "full" ? "#F7E6BC" : template.textMuted;

      if (slide.headline.trim()) {
        c.save();
        c.globalAlpha = pHead;
        c.fillStyle = headColor;
        c.shadowColor = "rgba(0,0,0,0.45)";
        c.shadowBlur = slide.layout === "full" ? 16 : 6;
        c.textAlign = "center";
        c.textBaseline = "middle";
        const fSize = Math.round(scaleUnit * (slide.layout === "text-only" ? 0.084 : 0.072) * scriptBoost);
        c.font = `${headWeight} ${fSize}px ${headingFamily}`;
        c.fillText(slide.headline.trim(), textCx, headY + (1 - pHead) * 26, textMaxW);
        c.restore();
      }

      if (slide.subtext.trim()) {
        c.save();
        c.globalAlpha = pSub;
        c.fillStyle = subColor;
        c.shadowColor = "rgba(0,0,0,0.42)";
        c.shadowBlur = slide.layout === "full" ? 12 : 4;
        c.textAlign = "center";
        c.textBaseline = "top";
        const fSize = Math.round(scaleUnit * 0.036);
        c.font = `500 ${fSize}px ${bodyFamily}`;
        const lines = wrapLines(c, slide.subtext, textMaxW);
        lines.slice(0, 3).forEach((ln, idx) => {
          c.fillText(ln, textCx, subY + (1 - pSub) * 16 + idx * fSize * 1.42, textMaxW);
        });
        c.restore();
      }

      if (from.trim() && slide === slides[slides.length - 1]) {
        c.save();
        c.globalAlpha = pSub * 0.92;
        c.fillStyle = slide.layout === "full" ? "#F7D98A" : template.accent;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.font = `700 ${Math.round(scaleUnit * 0.029)}px ${bodyFamily}`;
        c.fillText(from.trim(), textCx, h * 0.935, textMaxW);
        c.restore();
      }
    };

    /**
     * Composites Slide A -> Slide B using CapCut-grade multi-pass motion blur transitions!
     */
    const compositeTransition = (
      aCanvas: HTMLCanvasElement,
      bCanvas: HTMLCanvasElement,
      tRaw: number,
    ) => {
      const t = easeInOutCubic(tRaw);
      const blurIntensity = Math.sin(tRaw * Math.PI); // peaks at 0.5 midpoint

      if (transition === "whip-blur") {
        // Directional horizontal whip-pan with 5-pass smear motion blur
        const shiftX = -t * w;
        ctx.fillStyle = template.bgBottom;
        ctx.fillRect(0, 0, w, h);
        const passes = 5;
        const smear = blurIntensity * w * 0.085;
        for (let i = 0; i < passes; i += 1) {
          const offset = ((i - (passes - 1) / 2) / passes) * smear;
          ctx.save();
          ctx.globalAlpha = i === 2 ? 0.55 : 0.24;
          ctx.drawImage(aCanvas, shiftX + offset, 0);
          ctx.drawImage(bCanvas, shiftX + w + offset, 0);
          ctx.restore();
        }
      } else if (transition === "zoom-blur") {
        // TikTok / CapCut radial zoom-blur punch
        const outPhase = tRaw < 0.5;
        ctx.fillStyle = template.bgBottom;
        ctx.fillRect(0, 0, w, h);
        const passes = 5;
        for (let i = 0; i < passes; i += 1) {
          const k = i / (passes - 1);
          ctx.save();
          if (outPhase) {
            const p = tRaw * 2;
            const sc = 1 + easeInOutCubic(p) * 0.42 + k * blurIntensity * 0.22;
            ctx.globalAlpha = (1 - p * 0.35) * (0.35 / passes + (i === 0 ? 0.45 : 0.14));
            ctx.translate(w / 2, h / 2);
            ctx.scale(sc, sc);
            ctx.drawImage(aCanvas, -w / 2, -h / 2);
          } else {
            const p = (tRaw - 0.5) * 2;
            const sc = 1.44 - easeOutCubic(p) * 0.44 + k * blurIntensity * 0.18;
            ctx.globalAlpha = 0.22 + (i === 0 ? 0.52 : 0.12);
            ctx.translate(w / 2, h / 2);
            ctx.scale(sc, sc);
            ctx.drawImage(bCanvas, -w / 2, -h / 2);
          }
          ctx.restore();
        }
        // Subtle kinetic white flash at punch peak
        if (blurIntensity > 0.65) {
          ctx.save();
          ctx.fillStyle = `rgba(255, 250, 235, ${(blurIntensity - 0.65) * 0.75})`;
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        }
      } else if (transition === "spin-blur") {
        // Energetic rotational blur burst
        const outPhase = tRaw < 0.5;
        ctx.fillStyle = template.bgBottom;
        ctx.fillRect(0, 0, w, h);
        const passes = 4;
        for (let i = 0; i < passes; i += 1) {
          ctx.save();
          ctx.translate(w / 2, h / 2);
          if (outPhase) {
            const p = tRaw * 2;
            const ang = easeInOutCubic(p) * 0.42 + i * 0.045 * blurIntensity;
            const sc = 1 + p * 0.3;
            ctx.rotate(ang);
            ctx.scale(sc, sc);
            ctx.globalAlpha = i === 0 ? 0.55 : 0.22;
            ctx.drawImage(aCanvas, -w / 2, -h / 2);
          } else {
            const p = (tRaw - 0.5) * 2;
            const ang = -(1 - easeOutCubic(p)) * 0.42 - i * 0.04 * blurIntensity;
            const sc = 1.3 - easeOutCubic(p) * 0.3;
            ctx.rotate(ang);
            ctx.scale(sc, sc);
            ctx.globalAlpha = i === 0 ? 0.6 : 0.2;
            ctx.drawImage(bCanvas, -w / 2, -h / 2);
          }
          ctx.restore();
        }
      } else if (transition === "slide-up") {
        // Vertical TikTok push with vertical smear trail
        const shiftY = -t * h;
        const smear = blurIntensity * h * 0.06;
        for (let i = 0; i < 4; i += 1) {
          const offset = ((i - 1.5) / 4) * smear;
          ctx.save();
          ctx.globalAlpha = i === 1 ? 0.58 : 0.24;
          ctx.drawImage(aCanvas, 0, shiftY + offset);
          ctx.drawImage(bCanvas, 0, shiftY + h + offset);
          ctx.restore();
        }
      } else if (transition === "wipe") {
        const splitX = Math.round(t * w);
        ctx.drawImage(aCanvas, 0, 0);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, splitX, h);
        ctx.clip();
        ctx.drawImage(bCanvas, 0, 0);
        ctx.restore();
        // Golden light edge seam
        ctx.save();
        const edge = ctx.createLinearGradient(splitX - 24, 0, splitX + 24, 0);
        edge.addColorStop(0, "rgba(255,235,175,0)");
        edge.addColorStop(0.5, "rgba(255,235,175,0.85)");
        edge.addColorStop(1, "rgba(255,235,175,0)");
        ctx.fillStyle = edge;
        ctx.fillRect(splitX - 24, 0, 48, h);
        ctx.restore();
      } else {
        // glow-fade: warm golden bloom dissolve
        ctx.drawImage(aCanvas, 0, 0);
        ctx.save();
        ctx.globalAlpha = t;
        ctx.drawImage(bCanvas, 0, 0);
        ctx.restore();
        ctx.save();
        ctx.fillStyle = `rgba(255, 240, 200, ${blurIntensity * 0.32})`;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
    };

    let rafId = 0;
    lastFrameNowRef.current = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min(0.08, Math.max(0, (now - lastFrameNowRef.current) / 1000));
      lastFrameNowRef.current = now;

      if (!paused) {
        timelinePosRef.current = (timelinePosRef.current + dt) % totalDurationSec;
      }

      const globalSec = timelinePosRef.current;

      // Determine active slide index
      let activeIdx = 0;
      for (let i = 0; i < intervals.length; i += 1) {
        if (globalSec >= intervals[i].start && globalSec < intervals[i].end) {
          activeIdx = i;
          break;
        }
      }
      const cur = intervals[activeIdx];
      const localSec = globalSec - cur.start;
      const remaining = cur.end - globalSec;
      const transDur = Math.min(TRANSITION_SEC, cur.dur * 0.35);
      const inTransition = slides.length > 1 && remaining < transDur;

      // Beat Pulse subtle zoom thump
      const beatScale =
        cameraFx === "beat-pulse"
          ? 1 + Math.pow(Math.max(0, Math.sin(globalSec * Math.PI * 2)), 6) * 0.032
          : 1;

      ctx.save();
      if (beatScale !== 1) {
        ctx.translate(w / 2, h / 2);
        ctx.scale(beatScale, beatScale);
        ctx.translate(-w / 2, -h / 2);
      }

      if (inTransition) {
        const nextIdx = (activeIdx + 1) % slides.length;
        const tRaw = 1 - remaining / transDur;
        renderSlideToContext(ctxA, slides[activeIdx], localSec, cur.dur, globalSec);
        renderSlideToContext(ctxB, slides[nextIdx], tRaw * transDur, intervals[nextIdx].dur, globalSec);
        compositeTransition(offA.current!, offB.current!, tRaw);
      } else {
        renderSlideToContext(ctxA, slides[activeIdx], localSec, cur.dur, globalSec);
        ctx.drawImage(offA.current!, 0, 0);
      }
      ctx.restore();

      // 3. Camera FX overlays (Light Leaks / Bokeh / Film Grain)
      if (cameraFx === "light-leak") {
        const lx = w * (0.15 + Math.sin(globalSec * 0.9) * 0.25);
        const ly = h * (0.2 + Math.cos(globalSec * 0.7) * 0.22);
        const leak = ctx.createRadialGradient(lx, ly, 10, lx, ly, Math.max(w, h) * 0.55);
        leak.addColorStop(0, "rgba(255, 165, 92, 0.28)");
        leak.addColorStop(0.5, "rgba(244, 114, 148, 0.14)");
        leak.addColorStop(1, "rgba(0,0,0,0)");
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.fillStyle = leak;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      } else if (cameraFx === "bokeh") {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        for (let b = 0; b < 9; b += 1) {
          const bx = ((b * 183 + globalSec * 22) % (w + 120)) - 60;
          const by = ((b * 239 + Math.sin(globalSec + b) * 40) % h + h) % h;
          const br = 28 + (b % 4) * 18;
          const bg = ctx.createRadialGradient(bx, by, 2, bx, by, br);
          bg.addColorStop(0, "rgba(255, 236, 178, 0.26)");
          bg.addColorStop(1, "rgba(255, 236, 178, 0)");
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (cameraFx === "film-grain") {
        ctx.save();
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        for (let g = 0; g < 65; g += 1) {
          const gx = ((Math.sin(g * 91.7 + globalSec * 47) * 0.5 + 0.5) * w) | 0;
          const gy = ((Math.cos(g * 53.3 + globalSec * 31) * 0.5 + 0.5) * h) | 0;
          ctx.fillRect(gx, gy, 3, 3);
        }
        ctx.restore();
      }

      // 4. Occasion animated particle overlay (Balloons, Confetti, Petals, Hearts, Lanterns, Snow, Fireworks, Sparkles)
      for (const p of particles) {
        if (!paused) {
          p.x += p.vx + Math.sin(globalSec * 1.6 + p.phase) * 0.55;
          p.y += p.vy;
          p.angle += p.spin;
          const padWrap = activeEffect === "balloons" ? 85 : 30;
          if (p.y > h + padWrap) {
            p.y = -padWrap;
            p.x = (p.x + w * 0.37) % w;
          } else if (p.y < -padWrap) {
            p.y = h + padWrap;
            p.x = (p.x + w * 0.29) % w;
          }
          if (p.x < -padWrap) p.x = w + padWrap;
          if (p.x > w + padWrap) p.x = -padWrap;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        if (activeEffect !== "balloons") ctx.rotate(p.angle);
        ctx.fillStyle = p.color;

        if (activeEffect === "balloons") {
          ctx.globalAlpha = 0.78;
          drawGlossyBalloon(ctx, p.size, p.color);
        } else if (activeEffect === "confetti") {
          ctx.globalAlpha = 0.85;
          ctx.fillRect(-p.size * 0.6, -p.size * 0.3, p.size * 1.2, p.size * 0.55);
        } else if (activeEffect === "petals") {
          ctx.globalAlpha = 0.74;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.9, p.size * 0.48, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (activeEffect === "hearts") {
          ctx.globalAlpha = 0.72;
          drawHeart(ctx, 0, 0, p.size * 0.88);
        } else if (activeEffect === "snow") {
          ctx.globalAlpha = 0.8;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.38, 0, Math.PI * 2);
          ctx.fill();
        } else if (activeEffect === "lanterns") {
          const pulse = 0.55 + Math.sin(globalSec * 2.4 + p.phase) * 0.35;
          ctx.globalAlpha = pulse;
          const orb = ctx.createRadialGradient(0, 0, 1, 0, 0, p.size * 1.65);
          orb.addColorStop(0, "#FFF7D6");
          orb.addColorStop(0.5, template.accent);
          orb.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = orb;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 1.65, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const twinkle = 0.35 + Math.abs(Math.sin(globalSec * 2.6 + p.phase)) * 0.65;
          ctx.globalAlpha = twinkle;
          drawStar(ctx, 0, 0, p.size * 0.75);
        }
        ctx.restore();
      }

      if (activeEffect === "fireworks") {
        const burstCycle = (globalSec * 0.6) % 1;
        const bx = w * (0.24 + (Math.floor(globalSec * 0.6) % 3) * 0.26);
        const by = h * 0.22;
        const radius = easeOutCubic(burstCycle) * Math.min(w, h) * 0.16;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - burstCycle);
        for (let k = 0; k < 14; k += 1) {
          const a = (k / 14) * Math.PI * 2;
          ctx.fillStyle = k % 2 === 0 ? template.accent : template.accentSecondary;
          ctx.beginPath();
          ctx.arc(bx + Math.cos(a) * radius, by + Math.sin(a) * radius, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Throttled UI timeline callback (~12fps) to avoid React re-render pressure
      if (onTimeUpdateRef.current && now - lastUiReportRef.current > 85) {
        lastUiReportRef.current = now;
        onTimeUpdateRef.current(globalSec, activeIdx, totalDurationSec);
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    template,
    slides,
    totalDurationSec,
    transition,
    filter,
    cameraFx,
    activeEffect,
    from,
    aspect,
    fontStyle,
    paused,
  ]);

  const { w, h } = DIMENSIONS[aspect];

  return (
    <canvas
      ref={canvasRef}
      className={`video-card-canvas ${className}`}
      style={{ aspectRatio: `${w} / ${h}` }}
      aria-label={`Animated video greeting card: ${template.title}`}
    />
  );
});

export default AnimatedVideoCanvas;
