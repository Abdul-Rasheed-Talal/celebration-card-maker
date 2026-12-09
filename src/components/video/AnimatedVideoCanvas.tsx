"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import type { VideoMelody, VideoTemplate } from "@/lib/video-templates";

export type VideoAspect = "portrait" | "square" | "landscape";

export type AnimatedVideoHandle = {
  recordVideo: (durationMs?: number) => Promise<Blob>;
  replay: () => void;
};

type Props = {
  template: VideoTemplate;
  headline: string;
  name: string;
  message: string;
  from: string;
  photoSrc?: string;
  aspect?: VideoAspect;
  fontStyle?: "classic" | "script" | "modern";
  paused?: boolean;
  className?: string;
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
  life: number;
};

const DIMENSIONS: Record<VideoAspect, { w: number; h: number }> = {
  portrait: { w: 720, h: 1280 },
  square: { w: 900, h: 900 },
  landscape: { w: 1280, h: 720 },
};

/**
 * Gentle Web Audio API music-box melody player (zero external MP3 files!).
 */
export function playCardMelody(melody: VideoMelody): () => void {
  if (typeof window === "undefined") return () => {};
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return () => {};

  const ctx = new AudioCtx();
  const sequences: Record<VideoMelody, [number, number, number][]> = {
    // [freqHz, startSec, durationSec] — Happy Birthday opening motif
    birthday: [
      [261.63, 0.05, 0.25],
      [261.63, 0.35, 0.18],
      [293.66, 0.58, 0.42],
      [261.63, 1.05, 0.42],
      [349.23, 1.52, 0.42],
      [329.63, 2.0, 0.8],
      [261.63, 2.95, 0.25],
      [261.63, 3.25, 0.18],
      [293.66, 3.48, 0.42],
      [261.63, 3.95, 0.42],
      [392.0, 4.42, 0.42],
      [349.23, 4.9, 0.9],
    ],
    celebration: [
      [329.63, 0.08, 0.28],
      [392.0, 0.38, 0.28],
      [523.25, 0.68, 0.5],
      [493.88, 1.25, 0.28],
      [523.25, 1.58, 0.65],
      [659.25, 2.35, 0.85],
    ],
    warm: [
      [261.63, 0.1, 0.45],
      [329.63, 0.55, 0.45],
      [392.0, 1.0, 0.55],
      [523.25, 1.6, 0.7],
      [493.88, 2.35, 0.5],
      [392.0, 2.9, 0.85],
    ],
    peaceful: [
      [293.66, 0.1, 0.55],
      [349.23, 0.7, 0.55],
      [440.0, 1.3, 0.65],
      [523.25, 2.0, 0.75],
      [440.0, 2.85, 0.9],
    ],
  };

  const notes = sequences[melody] ?? sequences.warm;
  const now = ctx.currentTime;

  for (const [freq, start, dur] of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now + start);
    gain.gain.setValueAtTime(0.0001, now + start);
    gain.gain.exponentialRampToValueAtTime(0.11, now + start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + start);
    osc.stop(now + start + dur + 0.05);
  }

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
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

const AnimatedVideoCanvas = forwardRef<AnimatedVideoHandle, Props>(function AnimatedVideoCanvas(
  {
    template,
    headline,
    name,
    message,
    from,
    photoSrc,
    aspect = "portrait",
    fontStyle = "classic",
    paused = false,
    className = "",
  },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startTimeRef = useRef<number>(0);
  const photoImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!photoSrc) {
      photoImgRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      photoImgRef.current = img;
    };
    img.src = photoSrc;
  }, [photoSrc]);

  useImperativeHandle(ref, () => ({
    replay: () => {
      startTimeRef.current = performance.now();
    },
    recordVideo: async (durationMs = 6000): Promise<Blob> => {
      const canvas = canvasRef.current;
      if (!canvas || typeof canvas.captureStream !== "function" || typeof MediaRecorder === "undefined") {
        throw new Error("Video recording is not supported in this browser. Share the animated link instead!");
      }
      startTimeRef.current = performance.now();
      const stream = canvas.captureStream(30);
      const mimeType =
        MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
          ? "video/webm;codecs=vp9"
          : MediaRecorder.isTypeSupported("video/webm")
            ? "video/webm"
            : "";

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 3_500_000 })
        : new MediaRecorder(stream);

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      const stopped = new Promise<Blob>((resolve, reject) => {
        recorder.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          resolve(new Blob(chunks, { type: recorder.mimeType || "video/webm" }));
        };
        recorder.onerror = () => reject(new Error("Video recording failed."));
      });

      recorder.start();
      window.setTimeout(() => {
        if (recorder.state !== "inactive") recorder.stop();
      }, durationMs);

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

    const palette = [
      template.accent,
      template.accentSecondary,
      "#FFF4D6",
      "#FFFFFF",
    ];

    const count = template.effect === "snow" || template.effect === "confetti" ? 56 : 36;
    const particles: Particle[] = Array.from({ length: count }, (_, idx) => ({
      x: ((idx * 197.3) % w),
      y: ((idx * 131.7) % h),
      vx: ((idx % 7) - 3) * 0.45,
      vy:
        template.effect === "lanterns" || template.effect === "hearts"
          ? -(0.65 + (idx % 5) * 0.3)
          : 0.9 + (idx % 6) * 0.4,
      size: 6 + (idx % 9) * 1.8,
      angle: (idx * 0.7) % (Math.PI * 2),
      spin: ((idx % 5) - 2) * 0.03,
      color: palette[idx % palette.length],
      phase: idx * 0.65,
      life: (idx % 100) / 100,
    }));

    startTimeRef.current = performance.now();
    let rafId = 0;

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

    const drawHeart = (cx: number, cy: number, s: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy + s * 0.35);
      ctx.bezierCurveTo(cx - s, cy - s * 0.4, cx - s * 0.55, cy - s * 1.15, cx, cy - s * 0.45);
      ctx.bezierCurveTo(cx + s * 0.55, cy - s * 1.15, cx + s, cy - s * 0.4, cx, cy + s * 0.35);
      ctx.fill();
    };

    const drawStar = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const a = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r : r * 0.34;
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    };

    const renderFrame = (now: number) => {
      const elapsedSec = (now - startTimeRef.current) / 1000;

      // 1. Animated rich gradient backdrop
      const grad = ctx.createLinearGradient(0, 0, w * 0.3, h);
      grad.addColorStop(0, template.bgTop);
      grad.addColorStop(1, template.bgBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Soft breathing ambient glow orbs
      const glowX = w * (0.5 + Math.sin(elapsedSec * 0.5) * 0.14);
      const glowY = h * (0.34 + Math.cos(elapsedSec * 0.4) * 0.08);
      const glow = ctx.createRadialGradient(glowX, glowY, 10, glowX, glowY, Math.max(w, h) * 0.55);
      glow.addColorStop(0, `${template.accent}33`);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // 2. Background animated particles (confetti, petals, hearts, lanterns, snow, fireworks)
      for (const p of particles) {
        if (!paused) {
          p.x += p.vx + Math.sin(elapsedSec * 1.6 + p.phase) * 0.55;
          p.y += p.vy;
          p.angle += p.spin;
          if (p.y > h + 30) {
            p.y = -24;
            p.x = (p.x + w * 0.37) % w;
          } else if (p.y < -30) {
            p.y = h + 24;
            p.x = (p.x + w * 0.29) % w;
          }
          if (p.x < -30) p.x = w + 24;
          if (p.x > w + 30) p.x = -24;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;

        if (template.effect === "confetti") {
          ctx.globalAlpha = 0.85;
          ctx.fillRect(-p.size * 0.6, -p.size * 0.3, p.size * 1.2, p.size * 0.55);
        } else if (template.effect === "petals") {
          ctx.globalAlpha = 0.72;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.9, p.size * 0.48, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (template.effect === "hearts") {
          ctx.globalAlpha = 0.68;
          drawHeart(0, 0, p.size * 0.85);
        } else if (template.effect === "snow") {
          ctx.globalAlpha = 0.78;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.38, 0, Math.PI * 2);
          ctx.fill();
        } else if (template.effect === "lanterns") {
          const pulse = 0.55 + Math.sin(elapsedSec * 2.4 + p.phase) * 0.35;
          ctx.globalAlpha = pulse;
          const orb = ctx.createRadialGradient(0, 0, 1, 0, 0, p.size * 1.6);
          orb.addColorStop(0, "#FFF7D6");
          orb.addColorStop(0.5, template.accent);
          orb.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = orb;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 1.6, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // sparkles & fireworks
          const twinkle = 0.35 + Math.abs(Math.sin(elapsedSec * 2.6 + p.phase)) * 0.65;
          ctx.globalAlpha = twinkle;
          drawStar(0, 0, p.size * 0.75);
        }
        ctx.restore();
      }

      // Extra rhythmic golden firework bursts for fireworks template
      if (template.effect === "fireworks") {
        const burstCycle = (elapsedSec * 0.55) % 1;
        const bx = w * (0.25 + ((Math.floor(elapsedSec * 0.55) % 3) * 0.25));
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

      // 3. Outer editorial hairline frame
      const margin = Math.round(Math.min(w, h) * 0.045);
      ctx.save();
      ctx.strokeStyle = template.accent;
      ctx.globalAlpha = 0.62;
      ctx.lineWidth = 2.4;
      if (typeof ctx.roundRect === "function") {
        ctx.beginPath();
        ctx.roundRect(margin, margin, w - margin * 2, h - margin * 2, 18);
        ctx.stroke();
      } else {
        ctx.strokeRect(margin, margin, w - margin * 2, h - margin * 2);
      }
      ctx.restore();

      // 4. Centerpiece glass card surface + optional Ken Burns photo OR animated emblem
      const cardPadX = Math.round(w * 0.09);
      const cardPadY = Math.round(h * 0.1);
      const cardW = w - cardPadX * 2;
      const cardH = h - cardPadY * 2;

      ctx.save();
      ctx.fillStyle = template.cardSurface;
      ctx.strokeStyle = `${template.accent}66`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(cardPadX, cardPadY, cardW, cardH, 24);
      } else {
        ctx.rect(cardPadX, cardPadY, cardW, cardH);
      }
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      const photoImg = photoImgRef.current;
      const isLandscape = aspect === "landscape";

      // Layout coordinates cleanly adapt across Portrait, Square, and Landscape
      const textCenterX = isLandscape && photoImg ? cardPadX + cardW * 0.72 : w / 2;
      const textMaxW = isLandscape && photoImg ? cardW * 0.46 : cardW * 0.82;

      if (photoImg) {
        const photoR = isLandscape ? Math.min(cardW * 0.2, cardH * 0.34) : Math.min(cardW * 0.3, cardH * 0.17);
        const photoCx = isLandscape ? cardPadX + cardW * 0.25 : w / 2;
        const photoCy = isLandscape ? h / 2 : cardPadY + cardH * 0.28;
        const kenBurns = 1 + Math.sin(elapsedSec * 0.5) * 0.045 + 0.045;

        ctx.save();
        ctx.beginPath();
        ctx.arc(photoCx, photoCy, photoR, 0, Math.PI * 2);
        ctx.clip();

        const cover = Math.max((photoR * 2) / photoImg.naturalWidth, (photoR * 2) / photoImg.naturalHeight) * kenBurns;
        const dw = photoImg.naturalWidth * cover;
        const dh = photoImg.naturalHeight * cover;
        ctx.drawImage(photoImg, photoCx - dw / 2, photoCy - dh / 2, dw, dh);
        ctx.restore();

        ctx.save();
        ctx.strokeStyle = template.accent;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(photoCx, photoCy, photoR + 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else {
        // Animated minimalist celebration crest
        const crestX = w / 2;
        const crestY = isLandscape ? cardPadY + cardH * 0.18 : cardPadY + cardH * 0.22;
        const crestR = Math.min(w, h) * 0.075;
        const floatY = Math.sin(elapsedSec * 1.8) * 5;
        ctx.save();
        ctx.translate(crestX, crestY + floatY);
        ctx.strokeStyle = template.accent;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, crestR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = template.accent;
        drawStar(0, 0, crestR * 0.55);
        ctx.restore();
      }

      // 5. Staggered kinetic typography reveal
      const p1 = easeOutCubic((elapsedSec - 0.1) / 0.75);
      const p2 = easeOutCubic((elapsedSec - 0.55) / 0.75);
      const p3 = easeOutCubic((elapsedSec - 1.0) / 0.8);
      const p4 = easeOutCubic((elapsedSec - 1.45) / 0.75);

      const scaleUnit = Math.min(w, h);
      const scriptBoost = fontStyle === "script" ? 1.24 : 1;
      const headWeight = fontStyle === "script" ? 400 : 700;

      const headlineY = isLandscape
        ? cardPadY + cardH * (photoImg ? 0.24 : 0.34)
        : cardPadY + cardH * (photoImg ? 0.52 : 0.4);
      const nameY = headlineY + scaleUnit * 0.11;
      const msgY = nameY + scaleUnit * 0.12;
      const fromY = cardPadY + cardH * 0.86;

      // Headline
      if (headline.trim()) {
        ctx.save();
        ctx.globalAlpha = p1;
        ctx.fillStyle = template.textPrimary;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const fSize = Math.round(scaleUnit * 0.08 * scriptBoost);
        ctx.font = `${headWeight} ${fSize}px ${headingFamily}`;
        ctx.fillText(headline.trim(), textCenterX, headlineY + (1 - p1) * 26, textMaxW);
        ctx.restore();
      }

      // Recipient Name
      if (name.trim()) {
        ctx.save();
        ctx.globalAlpha = p2;
        ctx.fillStyle = template.accent;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const fSize = Math.round(scaleUnit * 0.068 * scriptBoost);
        ctx.font = `${headWeight} ${fSize}px ${headingFamily}`;
        ctx.fillText(name.trim(), textCenterX, nameY + (1 - p2) * 24, textMaxW);
        ctx.restore();
      }

      // Decorative rule
      ctx.save();
      ctx.globalAlpha = p2 * 0.7;
      ctx.strokeStyle = template.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const ruleW = Math.min(110, textMaxW * 0.32) * p2;
      const ruleY = (nameY + msgY) / 2 - 4;
      ctx.moveTo(textCenterX - ruleW, ruleY);
      ctx.lineTo(textCenterX + ruleW, ruleY);
      ctx.stroke();
      ctx.restore();

      // Personal Message (cleanly word-wrapped)
      if (message.trim()) {
        ctx.save();
        ctx.globalAlpha = p3;
        ctx.fillStyle = template.textMuted;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        const fSize = Math.round(scaleUnit * 0.036);
        ctx.font = `400 ${fSize}px ${bodyFamily}`;
        const lines = wrapLines(ctx, message, textMaxW);
        const step = fSize * 1.45;
        lines.slice(0, 5).forEach((line, idx) => {
          ctx.fillText(line, textCenterX, msgY + (1 - p3) * 18 + idx * step);
        });
        ctx.restore();
      }

      // From / Date signature
      if (from.trim()) {
        ctx.save();
        ctx.globalAlpha = p4 * 0.92;
        ctx.fillStyle = template.accent;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const fSize = Math.round(scaleUnit * 0.03);
        ctx.font = `600 ${fSize}px ${bodyFamily}`;
        ctx.fillText(from.trim(), textCenterX, fromY + (1 - p4) * 14, textMaxW);
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [template, headline, name, message, from, aspect, fontStyle, paused]);

  const { w, h } = DIMENSIONS[aspect];

  return (
    <canvas
      ref={canvasRef}
      className={`video-card-canvas ${className}`}
      style={{ aspectRatio: `${w} / ${h}` }}
      aria-label={`Animated greeting card: ${headline} ${name}`}
    />
  );
});

export default AnimatedVideoCanvas;
