"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useEventState } from "./EventThemeProvider";

/**
 * Seasonal & per-event hero atmosphere layer:
 * - Split cleanly into a TOP celestial/hanging garland layer (fairy lights,
 *   lanterns, crescent moon, bunting, marigold toran) and a BOTTOM horizon
 *   scene layer (snowy pines & Santa/gifts, skyline, mosque domes, diyas, etc.)
 *   so hanging elements always hang from the top and ground scenes always rest
 *   along the bottom edge — never colliding with hero text or card captions on
 *   desktop, tablet, or mobile.
 * - Canvas atmosphere draws visible two-tone snowflakes on winter/Christmas
 *   and crisp jewel-toned fireworks on New Year, gated cleanly on the client
 *   to avoid SSR hydration mismatches.
 */

export function isWinterSeason(now: Date): boolean {
  const m = now.getMonth() + 1;
  const d = now.getDate();
  return m === 12 || m === 1 || (m === 2 && d <= 15);
}

const NON_WINTER_EVENTS = new Set([
  "eid-ul-fitr",
  "eid-ul-adha",
  "ramadan",
  "diwali",
  "valentines-day",
  "pakistan-day",
  "independence-day-pk",
  "defence-day",
  "iqbal-day",
  "mothers-day",
  "fathers-day",
  "easter",
  "halloween",
  "thanksgiving",
]);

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

function useClientIsWinter(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => isWinterSeason(new Date()),
    () => false,
  );
}

/* ---------------- Canvas: visible winter snowfall & fireworks ---------------- */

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
      ([entry]) => {
        running = entry.isIntersecting && !document.hidden;
      },
      { threshold: 0 },
    );
    io.observe(canvas);
    const onVis = () => {
      running = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVis);

    type Flake = {
      x: number;
      y: number;
      r: number;
      vy: number;
      sway: number;
      phase: number;
      o: number;
      tint: string;
    };
    type Spark = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      color: string;
      r: number;
    };

    const flakeCount = canvas.width < 640 ? 48 : 80;
    const flakeTints = ["#ffffff", "#e0eefb", "#cfe4f7", "#ffffff"];
    const flakes: Flake[] = Array.from({ length: flakeCount }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.6 + Math.random() * 3.1,
      vy: 0.00038 + Math.random() * 0.00065,
      sway: 8 + Math.random() * 16,
      phase: Math.random() * Math.PI * 2,
      o: 0.52 + Math.random() * 0.42,
      tint: flakeTints[i % flakeTints.length],
    }));

    let sparks: Spark[] = [];
    let lastBurst = 0;
    const burstColors = ["#d49b27", "#25357f", "#c93b6b", "#3b82f6", "#e07a3d"];

    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (!running) return;
      const { width: w, height: h } = canvas;
      ctx.clearRect(0, 0, w, h);

      if (mode === "snow") {
        for (const f of flakes) {
          f.y += f.vy;
          if (f.y > 1.03) {
            f.y = -0.03;
            f.x = Math.random();
          }
          const x = f.x * w + Math.sin(t / 1500 + f.phase) * f.sway;
          const y = f.y * h;
          // Crisp cool rim + bright snow core so flakes read cleanly on frosted winter sky
          ctx.globalAlpha = f.o * 0.45;
          ctx.fillStyle = "#8bb4d9";
          ctx.beginPath();
          ctx.arc(x, y + 0.6, f.r + 0.8, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = f.o;
          ctx.fillStyle = f.tint;
          ctx.beginPath();
          ctx.arc(x, y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else {
        if (t - lastBurst > 1300 && sparks.length < 240) {
          lastBurst = t;
          const cx = w * (0.12 + Math.random() * 0.76);
          const cy = h * (0.1 + Math.random() * 0.3);
          const color = burstColors[Math.floor(Math.random() * burstColors.length)];
          for (let i = 0; i < 36; i++) {
            const a = (i / 36) * Math.PI * 2;
            const sp = 1.2 + Math.random() * 2.2;
            sparks.push({
              x: cx,
              y: cy,
              vx: Math.cos(a) * sp,
              vy: Math.sin(a) * sp,
              life: 1,
              color,
              r: 1.8 + Math.random() * 1.4,
            });
          }
        }
        sparks = sparks.filter((s) => s.life > 0.03);
        for (const s of sparks) {
          s.x += s.vx;
          s.y += s.vy;
          s.vy += 0.022;
          s.vx *= 0.985;
          s.life *= 0.97;
          ctx.globalAlpha = Math.max(0, s.life * 0.85);
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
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

/* ---------------- Reusable Editorial SVG Motifs ---------------- */

function FairyLightSwag({ colors }: { colors: string[] }) {
  const bulbs = Array.from({ length: 15 }, (_, i) => {
    const t = i / 14;
    const x = 40 + t * 1200;
    const y = 14 + Math.sin(t * Math.PI) * 34 + (i % 2 === 0 ? 4 : -2);
    const c = colors[i % colors.length];
    return (
      <g key={i}>
        <circle cx={x} cy={y + 8} r="13" fill={c} opacity="0.2" />
        <line x1={x} y1={y - 2} x2={x} y2={y + 4} stroke="#9a7b4f" strokeWidth="1.4" />
        <ellipse cx={x} cy={y + 8} rx="4.2" ry="6" fill={c} />
        <circle cx={x - 1.2} cy={y + 6.5} r="1.4" fill="#ffffff" opacity="0.7" />
      </g>
    );
  });
  return (
    <g>
      <path
        d="M 0 12 Q 320 64 640 34 Q 960 64 1280 12"
        fill="none"
        stroke="#7a6240"
        strokeWidth="1.8"
        opacity="0.55"
      />
      {bulbs}
    </g>
  );
}

function PineTree({
  x,
  y,
  s,
  tone = "#166534",
  snow = true,
}: {
  x: number;
  y: number;
  s: number;
  tone?: string;
  snow?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-5" y="-16" width="10" height="16" rx="2" fill="#6b4226" />
      <polygon points="0,-126 -34,-62 34,-62" fill={tone} />
      <polygon points="0,-100 -44,-34 44,-34" fill={tone} opacity="0.93" />
      <polygon points="0,-72 -52,-8 52,-8" fill={tone} opacity="0.88" />
      {snow ? (
        <>
          <path d="M 0 -126 L -15 -98 Q -5 -90 0 -96 Q 6 -90 15 -98 Z" fill="#f0f7fd" opacity="0.92" />
          <path d="M -22 -64 Q -10 -56 0 -64 Q 10 -56 22 -64 L 28 -54 Q 12 -46 0 -54 Q -12 -46 -28 -54 Z" fill="#f0f7fd" opacity="0.75" />
        </>
      ) : null}
      <circle cx="-16" cy="-52" r="4.2" fill="#e5b34c" />
      <circle cx="15" cy="-38" r="4.2" fill="#dc2626" />
      <circle cx="3" cy="-78" r="3.8" fill="#fde68a" />
      <circle cx="-22" cy="-24" r="3.8" fill="#dc2626" />
      <polygon
        points="0,-140 3.8,-130 13.5,-130 5.8,-124 8.6,-114 0,-120 -8.6,-114 -5.8,-124 -13.5,-130 -3.8,-130"
        fill="#f4d484"
      />
    </g>
  );
}

function Gift({
  x,
  y,
  s,
  body,
  ribbon,
}: {
  x: number;
  y: number;
  s: number;
  body: string;
  ribbon: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="30" ry="5" fill="#162420" opacity="0.12" />
      <rect x="-26" y="-34" width="52" height="34" rx="5" fill={body} />
      <rect x="-29" y="-44" width="58" height="12" rx="4" fill={body} />
      <rect x="-29" y="-44" width="58" height="12" rx="4" fill="#ffffff" opacity="0.12" />
      <rect x="-5" y="-44" width="10" height="44" fill={ribbon} />
      <ellipse cx="-11" cy="-52" rx="11" ry="6" fill="none" stroke={ribbon} strokeWidth="4" transform="rotate(-24 -11 -52)" />
      <ellipse cx="11" cy="-52" rx="11" ry="6" fill="none" stroke={ribbon} strokeWidth="4" transform="rotate(24 11 -52)" />
    </g>
  );
}

function Santa({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="36" ry="6" fill="#162420" opacity="0.14" />
      <path d="M-34 0 C-36 -44 -22 -66 0 -66 C22 -66 36 -44 34 0 Z" fill="#b91c1c" />
      <rect x="-34" y="-16" width="68" height="10" fill="#1f2937" />
      <rect x="-8" y="-15" width="16" height="8" rx="2" fill="none" stroke="#f4d484" strokeWidth="3" />
      <rect x="-4" y="-66" width="8" height="50" fill="#fff7ea" />
      <path d="M-30 -52 C-48 -44 -54 -30 -50 -18" fill="none" stroke="#b91c1c" strokeWidth="13" strokeLinecap="round" />
      <path d="M30 -54 C46 -62 52 -74 48 -86" fill="none" stroke="#b91c1c" strokeWidth="13" strokeLinecap="round" />
      <circle cx="-50" cy="-16" r="8" fill="#f2c9a4" />
      <circle cx="48" cy="-88" r="8" fill="#f2c9a4" />
      <circle cx="0" cy="-84" r="21" fill="#f2c9a4" />
      <path d="M-21 -82 C-24 -52 -12 -40 0 -40 C12 -40 24 -52 21 -82 C14 -70 -14 -70 -21 -82 Z" fill="#ffffff" />
      <circle cx="-7" cy="-88" r="2.6" fill="#1f2937" />
      <circle cx="7" cy="-88" r="2.6" fill="#1f2937" />
      <circle cx="0" cy="-80" r="4" fill="#e88f7a" />
      <circle cx="-13" cy="-79" r="4.5" fill="#f3a68f" opacity="0.8" />
      <circle cx="13" cy="-79" r="4.5" fill="#f3a68f" opacity="0.8" />
      <path d="M-22 -96 C-10 -122 18 -126 30 -112 C36 -104 30 -96 22 -98 L-22 -98 Z" fill="#b91c1c" />
      <rect x="-23" y="-102" width="46" height="10" rx="5" fill="#ffffff" />
      <circle cx="31" cy="-110" r="8" fill="#ffffff" />
    </g>
  );
}

function Lantern({
  x,
  len = 46,
  s = 1,
  tone = "#d49b27",
}: {
  x: number;
  len?: number;
  s?: number;
  tone?: string;
}) {
  const y = len;
  return (
    <g>
      <line x1={x} y1={0} x2={x} y2={y} stroke={tone} strokeWidth="2" opacity="0.7" />
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <circle cx="0" cy="24" r="34" fill="#fde68a" opacity="0.28" />
        <polygon points="-13,0 13,0 8,10 -8,10" fill={tone} />
        <path d="M-16 10 C-20 32 -12 48 0 52 C12 48 20 32 16 10 Z" fill="#f7c948" opacity="0.9" />
        <path d="M-16 10 C-20 32 -12 48 0 52 C12 48 20 32 16 10" fill="none" stroke={tone} strokeWidth="2.4" />
        <circle cx="0" cy="30" r="6.5" fill="#fffbeb" />
        <polygon points="-8,52 8,52 4,60 -4,60" fill={tone} />
      </g>
    </g>
  );
}

function Crescent({ x, y, s, tone = "#d49b27" }: { x: number; y: number; s: number; tone?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="0" r="44" fill={tone} opacity="0.14" />
      <path d="M 22 -30 A 38 38 0 1 0 22 30 A 30 30 0 1 1 22 -30 Z" fill={tone} />
      <polygon points="26,-24 29,-15 38,-15 31,-9 34,0 26,-6 18,0 21,-9 14,-15 23,-15" fill={tone} />
    </g>
  );
}

function Diya({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="-16" rx="22" ry="16" fill="#f59e0b" opacity="0.26" />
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
  const flags = Array.from({ length: 11 }, (_, i) => {
    const t = i / 10;
    const x = 60 + t * 1160;
    const y = 12 + Math.sin(t * Math.PI) * 32;
    return (
      <g key={i} transform={`translate(${x} ${y}) rotate(${-7 + i * 1.4})`}>
        <rect x="-24" y="0" width="48" height="30" rx="3" fill={tone} />
        <rect x="-24" y="0" width="12" height="30" fill="#ffffff" />
        <circle cx="7" cy="15" r="6" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeDasharray="26 12" />
      </g>
    );
  });
  return (
    <g>
      <path d="M 0 8 Q 640 76 1280 8" fill="none" stroke={tone} strokeWidth="2.6" opacity="0.65" />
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

/* ---------------- TOP Celestial / Hanging Layer (always anchored to top) ---------------- */

function TopAtmosphereScene({ eventId }: { eventId: string }) {
  switch (eventId) {
    case "christmas":
      return (
        <svg viewBox="0 0 1280 120" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
          <FairyLightSwag colors={["#c92a2a", "#e5b34c", "#166534", "#f59e0b"]} />
        </svg>
      );
    case "new-year":
      return (
        <svg viewBox="0 0 1280 120" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
          <FairyLightSwag colors={["#e5b34c", "#3b82f6", "#f4d484", "#c93b6b"]} />
        </svg>
      );
    case "eid-ul-fitr":
    case "eid-ul-adha":
      return (
        <svg viewBox="0 0 1280 160" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
          <Lantern x={90} len={22} s={0.85} />
          <Lantern x={175} len={44} s={0.7} />
          <Lantern x={1105} len={42} s={0.72} />
          <Lantern x={1195} len={20} s={0.88} />
          <Crescent x={1010} y={56} s={0.95} />
        </svg>
      );
    case "ramadan":
      return (
        <svg viewBox="0 0 1280 160" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
          <Crescent x={115} y={54} s={0.95} />
          <Lantern x={225} len={38} s={0.72} />
          <Lantern x={1055} len={40} s={0.72} />
          <Lantern x={1165} len={22} s={0.88} />
        </svg>
      );
    case "diwali":
      return (
        <svg viewBox="0 0 1280 120" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
          <FairyLightSwag colors={["#f59e0b", "#ea580c", "#fbbf24", "#d97706"]} />
        </svg>
      );
    case "valentines-day":
      return (
        <svg viewBox="0 0 1280 130" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
          <Heart x={95} y={70} s={0.75} tone="#f2a7bd" opacity={0.65} />
          <Heart x={165} y={48} s={0.48} tone="#e0527d" opacity={0.45} />
          <Heart x={1185} y={70} s={0.75} tone="#f2a7bd" opacity={0.65} />
          <Heart x={1115} y={48} s={0.48} tone="#e0527d" opacity={0.45} />
        </svg>
      );
    case "quaid-e-azam-day":
    case "pakistan-day":
    case "independence-day-pk":
    case "defence-day":
    case "iqbal-day":
      return (
        <svg viewBox="0 0 1280 120" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
          <Bunting />
        </svg>
      );
    case "halloween":
      return (
        <svg viewBox="0 0 1280 140" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
          <circle cx="1160" cy="64" r="42" fill="#fde68a" opacity="0.88" />
          <circle cx="1142" cy="54" r="36" fill="#fbf3e6" opacity="0.55" />
        </svg>
      );
    default:
      return null;
  }
}

/* ---------------- BOTTOM Horizon Scene Layer (grounded cleanly at bottom edge) ---------------- */

function BottomHorizonWide({ eventId }: { eventId: string }) {
  switch (eventId) {
    case "christmas":
      return (
        <svg viewBox="0 0 1280 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          {/* Soft winter snowdrifts grounding the scene */}
          <path d="M 0 230 L 0 194 Q 240 162 520 198 Q 860 226 1280 182 L 1280 230 Z" fill="#ffffff" opacity="0.82" />
          <path d="M 0 230 L 0 208 Q 360 188 740 208 Q 1040 222 1280 198 L 1280 230 Z" fill="#eaf3fb" opacity="0.72" />
          <PineTree x={64} y={222} s={1.25} />
          <PineTree x={136} y={224} s={0.86} tone="#15803d" />
          <Santa x={212} y={220} s={0.96} />
          <Gift x={294} y={224} s={0.86} body="#b91c1c" ribbon="#f4d484" />
          <Gift x={352} y={224} s={0.66} body="#166534" ribbon="#f4d484" />
          <PineTree x={1216} y={222} s={1.2} />
          <PineTree x={1142} y={224} s={0.84} tone="#15803d" />
          <Gift x={1068} y={224} s={0.82} body="#a61c1c" ribbon="#ffffff" />
          <Gift x={1016} y={224} s={0.64} body="#d49b27" ribbon="#b91c1c" />
        </svg>
      );
    case "new-year":
      return (
        <svg viewBox="0 0 1280 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <g fill="#18245c" opacity="0.34">
            <rect x="0" y="96" width="84" height="124" />
            <rect x="92" y="64" width="66" height="156" />
            <rect x="166" y="128" width="54" height="92" />
            <rect x="1062" y="120" width="56" height="100" />
            <rect x="1126" y="72" width="68" height="148" />
            <rect x="1202" y="102" width="78" height="118" />
          </g>
          <Gift x={256} y={218} s={0.92} body="#25357f" ribbon="#f4d484" />
          <Gift x={1024} y={218} s={0.84} body="#b0234a" ribbon="#f4d484" />
        </svg>
      );
    case "eid-ul-fitr":
    case "eid-ul-adha":
    case "ramadan":
      return (
        <svg viewBox="0 0 1280 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <g fill="#0b6e4f" opacity="0.22">
            <path d="M0 180 L0 122 L150 122 L150 180 Z" />
            <path d="M28 122 C28 74 122 74 122 122 Z" />
            <rect x="160" y="54" width="16" height="126" />
            <polygon points="168,36 160,54 176,54" />
            <path d="M1130 180 L1130 116 L1280 116 L1280 180 Z" />
            <path d="M1158 116 C1158 68 1252 68 1252 116 Z" />
            <rect x="1104" y="48" width="16" height="132" />
            <polygon points="1112,30 1104,48 1120,48" />
          </g>
        </svg>
      );
    case "diwali":
      return (
        <svg viewBox="0 0 1280 140" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Diya x={86} y={118} s={1.25} />
          <Diya x={182} y={124} s={0.95} />
          <Diya x={1194} y={118} s={1.25} />
          <Diya x={1098} y={124} s={0.95} />
        </svg>
      );
    case "valentines-day":
      return (
        <svg viewBox="0 0 1280 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Heart x={92} y={142} s={1.25} tone="#b0234a" opacity={0.48} />
          <Heart x={176} y={162} s={0.85} tone="#e0527d" opacity={0.42} />
          <Heart x={1188} y={142} s={1.25} tone="#b0234a" opacity={0.48} />
          <Heart x={1104} y={162} s={0.85} tone="#e0527d" opacity={0.42} />
        </svg>
      );
    case "quaid-e-azam-day":
    case "pakistan-day":
    case "independence-day-pk":
    case "defence-day":
    case "iqbal-day":
      return (
        <svg viewBox="0 0 1280 140" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Crescent x={94} y={96} s={0.78} tone="#0b6e2f" />
          <Crescent x={1186} y={96} s={0.78} tone="#0b6e2f" />
        </svg>
      );
    case "halloween":
      return (
        <svg viewBox="0 0 1280 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Pumpkin x={96} y={126} s={1.08} />
          <Pumpkin x={188} y={138} s={0.74} />
          <Pumpkin x={1184} y={128} s={1.0} />
        </svg>
      );
    case "mothers-day":
    case "fathers-day":
      return (
        <svg viewBox="0 0 1280 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Flower x={84} y={114} s={1.15} petal={eventId === "mothers-day" ? "#e58bb5" : "#7aa2c4"} />
          <Flower x={162} y={134} s={0.85} petal={eventId === "mothers-day" ? "#c65b8f" : "#4a6f8f"} />
          <Flower x={1196} y={114} s={1.15} petal={eventId === "mothers-day" ? "#e58bb5" : "#7aa2c4"} />
          <Flower x={1118} y={134} s={0.85} petal={eventId === "mothers-day" ? "#c65b8f" : "#4a6f8f"} />
        </svg>
      );
    case "easter":
      return (
        <svg viewBox="0 0 1280 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Egg x={92} y={126} s={1.05} tone="#f9d5e5" stripe="#c65b8f" />
          <Egg x={168} y={136} s={0.8} tone="#d7ecd2" stripe="#6d7c2e" />
          <Egg x={1188} y={126} s={1.05} tone="#dbeafe" stripe="#3b82f6" />
          <Egg x={1112} y={136} s={0.8} tone="#fef3c7" stripe="#d97706" />
        </svg>
      );
    case "thanksgiving":
      return (
        <svg viewBox="0 0 1280 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Leaf x={88} y={118} s={1.15} tone="#c2611f" rotate={-18} />
          <Leaf x={168} y={134} s={0.88} tone="#96502a" rotate={22} />
          <Leaf x={1192} y={118} s={1.15} tone="#b45309" rotate={18} />
          <Leaf x={1112} y={134} s={0.88} tone="#d97706" rotate={-22} />
        </svg>
      );
    default:
      return null;
  }
}

function BottomHorizonCompact({ eventId }: { eventId: string }) {
  const vb = "0 0 640 165";
  switch (eventId) {
    case "christmas":
      return (
        <svg viewBox={vb} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          <path d="M 0 165 L 0 134 Q 180 112 340 138 Q 500 156 640 128 L 640 165 Z" fill="#ffffff" opacity="0.88" />
          <PineTree x={54} y={158} s={0.96} />
          <Santa x={136} y={156} s={0.82} />
          <Gift x={218} y={158} s={0.72} body="#b91c1c" ribbon="#f4d484" />
          <Gift x={442} y={158} s={0.68} body="#166534" ribbon="#f4d484" />
          <Gift x={500} y={158} s={0.76} body="#a61c1c" ribbon="#ffffff" />
          <PineTree x={584} y={158} s={0.92} tone="#15803d" />
        </svg>
      );
    case "new-year":
      return (
        <svg viewBox={vb} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          <g fill="#18245c" opacity="0.32">
            <rect x="0" y="78" width="66" height="87" />
            <rect x="74" y="54" width="54" height="111" />
            <rect x="512" y="60" width="54" height="105" />
            <rect x="574" y="84" width="66" height="81" />
          </g>
          <Gift x={176} y={160} s={0.78} body="#25357f" ribbon="#f4d484" />
          <Gift x={464} y={160} s={0.74} body="#b0234a" ribbon="#f4d484" />
        </svg>
      );
    case "eid-ul-fitr":
    case "eid-ul-adha":
    case "ramadan":
      return (
        <svg viewBox={vb} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          <g fill="#0b6e4f" opacity="0.24">
            <path d="M0 165 L0 116 L116 116 L116 165 Z" />
            <path d="M22 116 C22 76 94 76 94 116 Z" />
            <path d="M524 165 L524 110 L640 110 L640 165 Z" />
            <path d="M546 110 C546 70 618 70 618 110 Z" />
          </g>
        </svg>
      );
    case "diwali":
      return (
        <svg viewBox={vb} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          <Diya x={72} y={142} s={1.08} />
          <Diya x={160} y={148} s={0.82} />
          <Diya x={480} y={148} s={0.82} />
          <Diya x={568} y={142} s={1.08} />
        </svg>
      );
    case "valentines-day":
      return (
        <svg viewBox={vb} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          <Heart x={66} y={138} s={1.05} tone="#b0234a" opacity={0.5} />
          <Heart x={144} y={152} s={0.72} tone="#e0527d" opacity={0.44} />
          <Heart x={574} y={138} s={1.05} tone="#b0234a" opacity={0.5} />
          <Heart x={496} y={152} s={0.72} tone="#e0527d" opacity={0.44} />
        </svg>
      );
    case "quaid-e-azam-day":
    case "pakistan-day":
    case "independence-day-pk":
    case "defence-day":
    case "iqbal-day":
      return (
        <svg viewBox={vb} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          <Crescent x={72} y={118} s={0.68} tone="#0b6e2f" />
          <Crescent x={568} y={118} s={0.68} tone="#0b6e2f" />
        </svg>
      );
    case "halloween":
      return (
        <svg viewBox={vb} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          <Pumpkin x={78} y={134} s={0.92} />
          <Pumpkin x={562} y={134} s={0.92} />
        </svg>
      );
    case "mothers-day":
    case "fathers-day":
      return (
        <svg viewBox={vb} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          <Flower x={68} y={112} s={0.92} petal={eventId === "mothers-day" ? "#e58bb5" : "#7aa2c4"} />
          <Flower x={572} y={112} s={0.92} petal={eventId === "mothers-day" ? "#e58bb5" : "#7aa2c4"} />
        </svg>
      );
    case "easter":
      return (
        <svg viewBox={vb} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          <Egg x={70} y={132} s={0.9} tone="#f9d5e5" stripe="#c65b8f" />
          <Egg x={136} y={140} s={0.72} tone="#d7ecd2" stripe="#6d7c2e" />
          <Egg x={570} y={132} s={0.9} tone="#dbeafe" stripe="#3b82f6" />
          <Egg x={504} y={140} s={0.72} tone="#fef3c7" stripe="#d97706" />
        </svg>
      );
    case "thanksgiving":
      return (
        <svg viewBox={vb} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          <Leaf x={72} y={124} s={0.95} tone="#c2611f" rotate={-18} />
          <Leaf x={568} y={124} s={0.95} tone="#b45309" rotate={18} />
        </svg>
      );
    default:
      return null;
  }
}

export default function HeroAtmosphere() {
  const { primary } = useEventState();
  const reduced = useReducedMotion();
  const isWinter = useClientIsWinter();
  const eventId = primary?.def.id ?? null;

  // Snowfall on Christmas, New Year, or quiet winter days — never snowing on Eid/Diwali/etc.
  const snowing =
    eventId === "christmas" ||
    eventId === "new-year" ||
    (isWinter && (!eventId || !NON_WINTER_EVENTS.has(eventId)));
  const fireworks = eventId === "new-year";

  return (
    <div className="hero-atmosphere" aria-hidden="true">
      {eventId ? (
        <>
          <div className="hero-scene-top">
            <TopAtmosphereScene eventId={eventId} />
          </div>
          <div className="hero-scene-bottom hero-scene-wide">
            <BottomHorizonWide eventId={eventId} />
          </div>
          <div className="hero-scene-bottom hero-scene-compact">
            <BottomHorizonCompact eventId={eventId} />
          </div>
        </>
      ) : null}
      {!reduced && snowing ? <AtmosphereCanvas mode="snow" /> : null}
      {!reduced && fireworks ? <AtmosphereCanvas mode="fireworks" /> : null}
    </div>
  );
}
