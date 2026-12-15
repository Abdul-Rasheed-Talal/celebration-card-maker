"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useEventState } from "./EventThemeProvider";

/**
 * Hero enrichment layer (Abdul, 2026-12-16): per-event SVG scene art
 * (Santa/trees/gifts, lanterns, diyas, …) plus subtle winter snowfall
 * and New Year fireworks on canvas.
 *
 * Everything here is decorative (aria-hidden, pointer-events none,
 * absolutely positioned) so SSR copy, SEO and layout are untouched.
 * The ?event=&phase= override drives it exactly like production.
 * Reduced-motion disables the canvases; the static SVG art remains.
 */

/** Winter window: 1 Dec – 15 Feb (northern winter). Snowfall runs for the
 *  whole season, independent of any single event, and stops after. */
export function isWinterSeason(now: Date): boolean {
  const m = now.getMonth() + 1;
  const d = now.getDate();
  return m === 12 || m === 1 || (m === 2 && d <= 15);
}

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/* ---------------- canvas: snowfall / fireworks ---------------- */

function AtmosphereCanvas({ mode }: { mode: "snow" | "fireworks" }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let running = true;
    const parent = canvas.parentElement;
    const resize = () => {
      const r = parent?.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(r?.width ?? 0));
      canvas.height = Math.max(1, Math.floor(r?.height ?? 0));
    };
    resize();
    const ro = new ResizeObserver(resize);
    if (parent) ro.observe(parent);

    const io = new IntersectionObserver(
      ([entry]) => { running = entry.isIntersecting && !document.hidden; },
      { threshold: 0 },
    );
    io.observe(canvas);
    const onVis = () => { running = !document.hidden; };
    document.addEventListener("visibilitychange", onVis);

    type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number; o: number };
    type Spark = { x: number; y: number; vx: number; vy: number; life: number; color: string };
    const flakes: Flake[] = Array.from({ length: 70 }, () => ({
      x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.4,
      vy: 0.00035 + Math.random() * 0.0006, sway: 6 + Math.random() * 14,
      phase: Math.random() * Math.PI * 2, o: 0.35 + Math.random() * 0.55,
    }));
    let sparks: Spark[] = [];
    let lastBurst = 0;
    const burstColors = ["#f4d484", "#f9a8d4", "#93c5fd", "#ffffff", "#fca5a5"];

    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (!running) return;
      const { width: w, height: h } = canvas;
      ctx.clearRect(0, 0, w, h);
      if (mode === "snow") {
        ctx.fillStyle = "#ffffff";
        for (const f of flakes) {
          f.y += f.vy;
          if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
          const x = f.x * w + Math.sin(t / 1600 + f.phase) * f.sway;
          ctx.globalAlpha = f.o;
          ctx.beginPath();
          ctx.arc(x, f.y * h, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else {
        if (t - lastBurst > 1400 && sparks.length < 260) {
          lastBurst = t;
          const cx = w * (0.12 + Math.random() * 0.76);
          const cy = h * (0.12 + Math.random() * 0.34);
          const color = burstColors[Math.floor(Math.random() * burstColors.length)];
          for (let i = 0; i < 42; i++) {
            const a = (i / 42) * Math.PI * 2;
            const sp = 1.1 + Math.random() * 2.1;
            sparks.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, color });
          }
        }
        sparks = sparks.filter((s) => s.life > 0.02);
        for (const s of sparks) {
          s.x += s.vx; s.y += s.vy; s.vy += 0.022; s.vx *= 0.985; s.life *= 0.972;
          ctx.globalAlpha = Math.max(0, s.life);
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [mode]);

  return <canvas ref={canvasRef} className="hero-atmosphere-canvas" aria-hidden="true" />;
}

/* ---------------- SVG scene pieces (flat, hand-drawn) ---------------- */

function Tree({ x, y, s, tone = "#166534" }: { x: number; y: number; s: number; tone?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-4" y="-14" width="8" height="14" fill="#6b4226" />
      <polygon points="0,-118 -34,-58 34,-58" fill={tone} />
      <polygon points="0,-96 -42,-32 42,-32" fill={tone} opacity="0.92" />
      <polygon points="0,-70 -50,-8 50,-8" fill={tone} opacity="0.85" />
      <circle cx="-16" cy="-52" r="4" fill="#e0a44b" />
      <circle cx="14" cy="-38" r="4" fill="#dc2626" />
      <circle cx="2" cy="-78" r="4" fill="#f4d484" />
      <polygon points="0,-132 4,-122 14,-122 6,-116 9,-106 0,-112 -9,-106 -6,-116 -14,-122 -4,-122" fill="#f4d484" />
    </g>
  );
}

function Gift({ x, y, s, body, ribbon }: { x: number; y: number; s: number; body: string; ribbon: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-26" y="-34" width="52" height="34" rx="4" fill={body} />
      <rect x="-29" y="-44" width="58" height="12" rx="4" fill={body} />
      <rect x="-5" y="-44" width="10" height="44" fill={ribbon} />
      <ellipse cx="-11" cy="-52" rx="11" ry="6" fill="none" stroke={ribbon} strokeWidth="4" transform="rotate(-24 -11 -52)" />
      <ellipse cx="11" cy="-52" rx="11" ry="6" fill="none" stroke={ribbon} strokeWidth="4" transform="rotate(24 11 -52)" />
    </g>
  );
}

function Santa({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* body */}
      <path d="M-34 0 C-36 -44 -22 -66 0 -66 C22 -66 36 -44 34 0 Z" fill="#b91c1c" />
      <rect x="-34" y="-16" width="68" height="10" fill="#1f2937" />
      <rect x="-8" y="-15" width="16" height="8" rx="2" fill="none" stroke="#f4d484" strokeWidth="3" />
      <rect x="-4" y="-66" width="8" height="50" fill="#fff7ea" />
      {/* arms */}
      <path d="M-30 -52 C-48 -44 -54 -30 -50 -18" fill="none" stroke="#b91c1c" strokeWidth="13" strokeLinecap="round" />
      <path d="M30 -54 C46 -62 52 -74 48 -86" fill="none" stroke="#b91c1c" strokeWidth="13" strokeLinecap="round" />
      <circle cx="-50" cy="-16" r="8" fill="#f2c9a4" />
      <circle cx="48" cy="-88" r="8" fill="#f2c9a4" />
      {/* head + beard */}
      <circle cx="0" cy="-84" r="21" fill="#f2c9a4" />
      <path d="M-21 -82 C-24 -52 -12 -40 0 -40 C12 -40 24 -52 21 -82 C14 -70 -14 -70 -21 -82 Z" fill="#ffffff" />
      <circle cx="-7" cy="-88" r="2.6" fill="#1f2937" />
      <circle cx="7" cy="-88" r="2.6" fill="#1f2937" />
      <circle cx="0" cy="-80" r="4" fill="#e88f7a" />
      <circle cx="-13" cy="-79" r="4.5" fill="#f3a68f" opacity="0.8" />
      <circle cx="13" cy="-79" r="4.5" fill="#f3a68f" opacity="0.8" />
      {/* hat */}
      <path d="M-22 -96 C-10 -122 18 -126 30 -112 C36 -104 30 -96 22 -98 L-22 -98 Z" fill="#b91c1c" />
      <rect x="-23" y="-102" width="46" height="10" rx="5" fill="#ffffff" />
      <circle cx="31" cy="-110" r="8" fill="#ffffff" />
    </g>
  );
}

function Lantern({ x, y, s, tone = "#e0a44b" }: { x: number; y: number; s: number; tone?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <line x1="0" y1="-70" x2="0" y2="-26" stroke={tone} strokeWidth="2" opacity="0.7" />
      <polygon points="-13,-26 13,-26 8,-16 -8,-16" fill={tone} />
      <path d="M-16 -16 C-20 6 -12 22 0 26 C12 22 20 6 16 -16 Z" fill="#f7c948" opacity="0.9" />
      <path d="M-16 -16 C-20 6 -12 22 0 26 C12 22 20 6 16 -16" fill="none" stroke={tone} strokeWidth="2.5" />
      <line x1="0" y1="-16" x2="0" y2="26" stroke={tone} strokeWidth="1.6" opacity="0.7" />
      <circle cx="0" cy="4" r="6" fill="#fff3c4" />
      <polygon points="-8,26 8,26 4,34 -4,34" fill={tone} />
    </g>
  );
}

function Crescent({ x, y, s, tone = "#e0a44b" }: { x: number; y: number; s: number; tone?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M 22 -30 A 38 38 0 1 0 22 30 A 30 30 0 1 1 22 -30 Z" fill={tone} />
      <polygon points="26,-24 29,-15 38,-15 31,-9 34,0 26,-6 18,0 21,-9 14,-15 23,-15" fill={tone} />
    </g>
  );
}

function Diya({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="-16" rx="16" ry="12" fill="#f59e0b" opacity="0.28" />
      <path d="M0 -30 C7 -18 7 -10 0 -6 C-7 -10 -7 -18 0 -30 Z" fill="#f59e0b" />
      <path d="M0 -20 C4 -13 4 -9 0 -7 C-4 -9 -4 -13 0 -20 Z" fill="#fde68a" />
      <path d="M-30 -6 L30 -6 C26 8 14 14 0 14 C-14 14 -26 8 -30 -6 Z" fill="#9a3412" />
      <rect x="-30" y="-9" width="60" height="5" rx="2.5" fill="#c2410c" />
    </g>
  );
}

function Heart({ x, y, s, tone, opacity = 1 }: { x: number; y: number; s: number; tone: string; opacity?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 14 C-22 -4 -30 -14 -30 -24 C-30 -36 -20 -44 -10 -44 C-3 -44 0 -39 0 -35 C0 -39 3 -44 10 -44 C20 -44 30 -36 30 -24 C30 -14 22 -4 0 14 Z"
      fill={tone}
      opacity={opacity}
    />
  );
}

function Flower({ x, y, s, petal, center = "#f4d484" }: { x: number; y: number; s: number; petal: string; center?: string }) {
  const petals = [0, 60, 120, 180, 240, 300].map((a) => (
    <ellipse key={a} cx="0" cy="-15" rx="9" ry="15" fill={petal} transform={`rotate(${a})`} />
  ));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 10 C2 30 -2 46 0 62" fill="none" stroke="#3f7d4e" strokeWidth="4" />
      <path d="M0 40 C-16 34 -22 24 -22 14 C-10 16 -2 26 0 40 Z" fill="#4c9a5f" />
      {petals}
      <circle r="8" fill={center} />
    </g>
  );
}

function Pumpkin({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-4 -34 C-2 -44 4 -48 10 -48 L8 -34 Z" fill="#3f6212" />
      <ellipse cx="0" cy="0" rx="42" ry="34" fill="#ea580c" />
      <ellipse cx="0" cy="0" rx="26" ry="34" fill="#f97316" />
      <ellipse cx="0" cy="0" rx="11" ry="34" fill="#fb923c" />
      <polygon points="-20,-10 -9,-10 -15,2" fill="#451a03" />
      <polygon points="9,-10 20,-10 15,2" fill="#451a03" />
      <path d="M-22 12 L-12 20 L-4 13 L4 21 L12 13 L22 12 L16 24 L-16 24 Z" fill="#451a03" />
    </g>
  );
}

function Bunting({ tone = "#0b6e2f" }: { tone?: string }) {
  const flags = Array.from({ length: 9 }, (_, i) => {
    const x = 60 + i * 135;
    const y = 26 + Math.sin((i / 8) * Math.PI) * 34;
    return (
      <g key={i} transform={`translate(${x} ${y}) rotate(${-8 + i * 2})`}>
        <rect x="-26" y="0" width="52" height="34" rx="3" fill={tone} />
        <rect x="-26" y="0" width="13" height="34" fill="#ffffff" />
        <circle cx="7" cy="17" r="7" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeDasharray="30 14" />
      </g>
    );
  });
  return (
    <g>
      <path d="M20 8 Q 640 92 1260 8" fill="none" stroke={tone} strokeWidth="3" opacity="0.65" />
      {flags}
    </g>
  );
}

function Egg({ x, y, s, tone, stripe }: { x: number; y: number; s: number; tone: string; stripe: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 -34 C16 -34 24 -12 24 6 C24 24 14 34 0 34 C-14 34 -24 24 -24 6 C-24 -12 -16 -34 0 -34 Z" fill={tone} />
      <path d="M-23 -2 L-14 -10 L-6 -2 L2 -10 L10 -2 L18 -10 L23 -4 L23 4 L-23 4 Z" fill={stripe} opacity="0.85" />
      <circle cx="-8" cy="18" r="4" fill={stripe} />
      <circle cx="9" cy="20" r="4" fill={stripe} />
    </g>
  );
}

function Leaf({ x, y, s, tone, rotate }: { x: number; y: number; s: number; tone: string; rotate: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      <path d="M0 -30 C18 -14 18 14 0 32 C-18 14 -18 -14 0 -30 Z" fill={tone} />
      <line x1="0" y1="-28" x2="0" y2="40" stroke="#7c4a21" strokeWidth="3" />
    </g>
  );
}

function Skyline() {
  return (
    <g fill="#18245c" opacity="0.55">
      <rect x="0" y="470" width="90" height="150" />
      <rect x="100" y="430" width="70" height="190" />
      <rect x="1080" y="440" width="80" height="180" />
      <rect x="1170" y="480" width="110" height="140" />
      {Array.from({ length: 26 }, (_, i) => (
        <rect
          key={i}
          x={18 + (i % 5) * 16 + (i > 12 ? 1070 : 0)}
          y={452 + Math.floor((i % 13) / 5) * 34}
          width="7"
          height="10"
          fill="#f4d484"
          opacity="0.9"
        />
      ))}
    </g>
  );
}

/** Scene per event id; viewBox is a wide hero band, art hugs the edges. */
function EventScene({ eventId }: { eventId: string }) {
  switch (eventId) {
    case "christmas":
      return (
        <svg viewBox="0 0 1280 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Tree x={70} y={620} s={1.5} />
          <Tree x={150} y={620} s={1.05} tone="#15803d" />
          <Santa x={238} y={618} s={1.25} />
          <Gift x={330} y={620} s={1.1} body="#b91c1c" ribbon="#f4d484" />
          <Gift x={398} y={620} s={0.8} body="#166534" ribbon="#f4d484" />
          <Tree x={1210} y={620} s={1.35} />
          <Tree x={1132} y={620} s={0.95} tone="#15803d" />
          <Gift x={1052} y={620} s={0.95} body="#a61c1c" ribbon="#ffffff" />
        </svg>
      );
    case "new-year":
      return (
        <svg viewBox="0 0 1280 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Skyline />
          <Gift x={238} y={620} s={1.15} body="#25357f" ribbon="#f4d484" />
          <Gift x={1050} y={620} s={0.9} body="#b0234a" ribbon="#f4d484" />
          {/* Wishes line is HTML in EventHeroCopy — SVG text clipped on mobile. */}
        </svg>
      );
    case "eid-ul-fitr":
    case "eid-ul-adha":
      return (
        <svg viewBox="0 0 1280 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Crescent x={1160} y={110} s={1.3} />
          <Lantern x={90} y={150} s={1.1} />
          <Lantern x={180} y={110} s={0.85} />
          <Lantern x={1040} y={170} s={0.95} />
          <g fill="#084f39" opacity="0.8">
            <path d="M0 620 L0 560 L120 560 L120 620 Z" />
            <path d="M1160 620 L1160 548 L1280 548 L1280 620 Z" />
            <path d="M28 560 C28 520 92 520 92 560 Z" />
            <path d="M1188 548 C1188 504 1252 504 1252 548 Z" />
          </g>
        </svg>
      );
    case "ramadan":
      return (
        <svg viewBox="0 0 1280 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Crescent x={150} y={105} s={1.15} />
          <Lantern x={1060} y={160} s={1.15} />
          <Lantern x={1160} y={120} s={0.9} />
          <Lantern x={960} y={115} s={0.75} />
          <Lantern x={250} y={175} s={0.8} />
        </svg>
      );
    case "diwali":
      return (
        <svg viewBox="0 0 1280 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Diya x={90} y={600} s={1.5} />
          <Diya x={190} y={612} s={1.1} />
          <Diya x={1190} y={600} s={1.5} />
          <Diya x={1090} y={612} s={1.1} />
          <Diya x={640} y={616} s={0.85} />
        </svg>
      );
    case "valentines-day":
      return (
        <svg viewBox="0 0 1280 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Heart x={100} y={560} s={1.5} tone="#b0234a" />
          <Heart x={190} y={600} s={1} tone="#e0527d" />
          <Heart x={1180} y={560} s={1.5} tone="#b0234a" />
          <Heart x={1090} y={605} s={0.95} tone="#e0527d" />
          <Heart x={150} y={130} s={0.7} tone="#f2a7bd" />
          <Heart x={1140} y={120} s={0.65} tone="#f2a7bd" />
        </svg>
      );
    case "quaid-e-azam-day":
    case "pakistan-day":
    case "independence-day-pk":
    case "defence-day":
    case "iqbal-day":
      return (
        <svg viewBox="0 0 1280 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Bunting />
          <Crescent x={640} y={540} s={1.1} tone="#0b6e2f" />
        </svg>
      );
    case "halloween":
      return (
        <svg viewBox="0 0 1280 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <circle cx="1150" cy="105" r="52" fill="#fde68a" />
          <circle cx="1128" cy="92" r="46" fill="var(--cream, #faf6ee)" opacity="0.55" />
          <Pumpkin x={110} y={575} s={1.25} />
          <Pumpkin x={215} y={600} s={0.85} />
          <Pumpkin x={1175} y={580} s={1.1} />
        </svg>
      );
    case "mothers-day":
    case "fathers-day":
      return (
        <svg viewBox="0 0 1280 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Flower x={90} y={520} s={1.35} petal={eventId === "mothers-day" ? "#e58bb5" : "#7aa2c4"} />
          <Flower x={175} y={548} s={1} petal={eventId === "mothers-day" ? "#c65b8f" : "#4a6f8f"} />
          <Flower x={1190} y={520} s={1.35} petal={eventId === "mothers-day" ? "#e58bb5" : "#7aa2c4"} />
          <Flower x={1105} y={548} s={1} petal={eventId === "mothers-day" ? "#c65b8f" : "#4a6f8f"} />
        </svg>
      );
    case "easter":
      return (
        <svg viewBox="0 0 1280 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Egg x={100} y={575} s={1.25} tone="#f9d5e5" stripe="#c65b8f" />
          <Egg x={185} y={592} s={0.95} tone="#d7ecd2" stripe="#6d7c2e" />
          <Egg x={1180} y={575} s={1.25} tone="#dbeafe" stripe="#3b82f6" />
          <Egg x={1095} y={592} s={0.95} tone="#fef3c7" stripe="#d97706" />
          <Flower x={270} y={545} s={0.9} petal="#f2c14e" />
          <Flower x={1010} y={545} s={0.9} petal="#f2c14e" />
        </svg>
      );
    case "thanksgiving":
      return (
        <svg viewBox="0 0 1280 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Leaf x={95} y={555} s={1.3} tone="#c2611f" rotate={-18} />
          <Leaf x={185} y={590} s={1} tone="#96502a" rotate={22} />
          <Leaf x={1185} y={555} s={1.3} tone="#b45309" rotate={18} />
          <Leaf x={1095} y={590} s={1} tone="#d97706" rotate={-22} />
        </svg>
      );
    default:
      return null;
  }
}

/**
 * Compact mobile scene (800×512). The wide 1280×620 scene with
 * preserveAspectRatio="slice" cropped to the centre strip on tall
 * phone heroes, cutting Santa/trees (at the edges) out entirely.
 * This variant re-composes the same pieces bigger inside a band whose
 * aspect matches phone widths, so everything stays in frame.
 */
function CompactScene({ eventId }: { eventId: string }) {
  const vb = "0 0 800 512";
  switch (eventId) {
    case "christmas":
      return (
        <svg viewBox={vb} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Tree x={85} y={512} s={1.9} />
          <Tree x={180} y={512} s={1.35} tone="#15803d" />
          <Santa x={272} y={510} s={1.65} />
          <Gift x={408} y={512} s={1.35} body="#b91c1c" ribbon="#f4d484" />
          <Gift x={488} y={512} s={1} body="#166534" ribbon="#f4d484" />
          <Gift x={618} y={512} s={1.1} body="#a61c1c" ribbon="#ffffff" />
          <Tree x={718} y={512} s={1.7} />
        </svg>
      );
    case "new-year":
      return (
        <svg viewBox={vb} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <g fill="#18245c" opacity="0.55">
            <rect x="0" y="362" width="90" height="150" />
            <rect x="100" y="322" width="70" height="190" />
            <rect x="630" y="332" width="80" height="180" />
            <rect x="720" y="372" width="80" height="140" />
            {Array.from({ length: 16 }, (_, i) => (
              <rect
                key={i}
                x={16 + (i % 4) * 18 + (i > 7 ? 632 : 0)}
                y={346 + Math.floor((i % 8) / 4) * 36}
                width="8"
                height="11"
                fill="#f4d484"
                opacity="0.9"
              />
            ))}
          </g>
          <circle cx="150" cy="80" r="4" fill="#c2983b" />
          <circle cx="400" cy="52" r="5" fill="#f4d484" />
          <circle cx="650" cy="86" r="4" fill="#c2983b" />
          <Gift x={252} y={512} s={1.45} body="#25357f" ribbon="#f4d484" />
          <Gift x={552} y={512} s={1.15} body="#b0234a" ribbon="#f4d484" />
        </svg>
      );
    case "eid-ul-fitr":
    case "eid-ul-adha":
      return (
        <svg viewBox={vb} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Crescent x={688} y={98} s={1.25} />
          <Lantern x={82} y={145} s={1.25} />
          <Lantern x={180} y={108} s={0.95} />
          <Lantern x={588} y={158} s={1.05} />
          <g fill="#084f39" opacity="0.8">
            <path d="M0 512 L0 452 L150 452 L150 512 Z" />
            <path d="M650 512 L650 440 L800 440 L800 512 Z" />
            <path d="M35 452 C35 402 115 402 115 452 Z" />
            <path d="M685 440 C685 386 765 386 765 440 Z" />
          </g>
        </svg>
      );
    case "ramadan":
      return (
        <svg viewBox={vb} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Crescent x={112} y={98} s={1.25} />
          <Lantern x={238} y={172} s={0.95} />
          <Lantern x={528} y={112} s={0.9} />
          <Lantern x={622} y={152} s={1.3} />
          <Lantern x={718} y={112} s={1.05} />
        </svg>
      );
    case "diwali":
      return (
        <svg viewBox={vb} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Diya x={88} y={484} s={1.75} />
          <Diya x={202} y={497} s={1.3} />
          <Diya x={400} y={500} s={1.05} />
          <Diya x={602} y={497} s={1.3} />
          <Diya x={714} y={484} s={1.75} />
        </svg>
      );
    case "valentines-day":
      return (
        <svg viewBox={vb} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Heart x={92} y={442} s={1.75} tone="#b0234a" />
          <Heart x={202} y={484} s={1.2} tone="#e0527d" />
          <Heart x={708} y={442} s={1.75} tone="#b0234a" />
          <Heart x={602} y={486} s={1.15} tone="#e0527d" />
          <Heart x={132} y={118} s={0.85} tone="#f2a7bd" />
          <Heart x={672} y={108} s={0.8} tone="#f2a7bd" />
        </svg>
      );
    case "quaid-e-azam-day":
    case "pakistan-day":
    case "independence-day-pk":
    case "defence-day":
    case "iqbal-day":
      return (
        <svg viewBox={vb} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <g transform="scale(0.625 1)">
            <Bunting />
          </g>
          <Crescent x={400} y={428} s={1.3} tone="#0b6e2f" />
        </svg>
      );
    case "halloween":
      return (
        <svg viewBox={vb} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <circle cx="688" cy="92" r="50" fill="#fde68a" />
          <circle cx="666" cy="80" r="44" fill="var(--cream, #faf6ee)" opacity="0.55" />
          <Pumpkin x={108} y={458} s={1.45} />
          <Pumpkin x={238} y={488} s={0.95} />
          <Pumpkin x={700} y={464} s={1.3} />
        </svg>
      );
    case "mothers-day":
    case "fathers-day":
      return (
        <svg viewBox={vb} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Flower x={92} y={402} s={1.55} petal={eventId === "mothers-day" ? "#e58bb5" : "#7aa2c4"} />
          <Flower x={205} y={438} s={1.2} petal={eventId === "mothers-day" ? "#c65b8f" : "#4a6f8f"} />
          <Flower x={708} y={402} s={1.55} petal={eventId === "mothers-day" ? "#e58bb5" : "#7aa2c4"} />
          <Flower x={598} y={438} s={1.2} petal={eventId === "mothers-day" ? "#c65b8f" : "#4a6f8f"} />
        </svg>
      );
    case "easter":
      return (
        <svg viewBox={vb} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Egg x={98} y={458} s={1.45} tone="#f9d5e5" stripe="#c65b8f" />
          <Egg x={205} y={482} s={1.1} tone="#d7ecd2" stripe="#6d7c2e" />
          <Flower x={312} y={438} s={1.05} petal="#f2c14e" />
          <Flower x={492} y={438} s={1.05} petal="#f2c14e" />
          <Egg x={602} y={482} s={1.1} tone="#fef3c7" stripe="#d97706" />
          <Egg x={704} y={458} s={1.45} tone="#dbeafe" stripe="#3b82f6" />
        </svg>
      );
    case "thanksgiving":
      return (
        <svg viewBox={vb} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Leaf x={98} y={442} s={1.5} tone="#c2611f" rotate={-18} />
          <Leaf x={215} y={482} s={1.15} tone="#96502a" rotate={22} />
          <Leaf x={702} y={442} s={1.5} tone="#b45309" rotate={18} />
          <Leaf x={588} y={482} s={1.15} tone="#d97706" rotate={-22} />
        </svg>
      );
    default:
      return null;
  }
}

export default function HeroAtmosphere() {
  const { primary } = useEventState();
  const reduced = useReducedMotion();
  const now = new Date();
  const eventId = primary?.def.id ?? null;
  // Snowfall: whole winter season; event override for Christmas/New Year
  // also forces it so previews show the full treatment out of season.
  const snowing =
    isWinterSeason(now) || eventId === "christmas" || eventId === "new-year";
  const fireworks = eventId === "new-year";

  return (
    <div className="hero-atmosphere" aria-hidden="true">
      {eventId ? (
        <>
          <div className="hero-scene hero-scene-wide">
            <EventScene eventId={eventId} />
          </div>
          <div className="hero-scene hero-scene-compact">
            <CompactScene eventId={eventId} />
          </div>
        </>
      ) : null}
      {!reduced && snowing ? <AtmosphereCanvas mode="snow" /> : null}
      {!reduced && fireworks ? <AtmosphereCanvas mode="fireworks" /> : null}
    </div>
  );
}
