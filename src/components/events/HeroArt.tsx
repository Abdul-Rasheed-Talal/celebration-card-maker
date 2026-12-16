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
  tone = "#1e5641",
  snow = true,
  star = true,
}: {
  x: number;
  y: number;
  s: number;
  tone?: string;
  snow?: boolean;
  star?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="1" rx="44" ry="5" fill="#162420" opacity="0.09" />
      <rect x="-5" y="-16" width="10" height="16" rx="2.5" fill="#6b4b35" />
      <polygon points="0,-118 -31,-58 31,-58" fill={tone} />
      <polygon points="0,-94 -41,-32 41,-32" fill={tone} opacity="0.94" />
      <polygon points="0,-68 -48,-8 48,-8" fill={tone} opacity="0.88" />
      {snow ? (
        <>
          <path d="M 0 -118 L -14 -92 Q -4 -85 0 -90 Q 5 -85 14 -92 Z" fill="#f5f9fd" opacity="0.92" />
          <path d="M -21 -60 Q -10 -52 0 -60 Q 10 -52 21 -60 L 26 -50 Q 11 -42 0 -50 Q -11 -42 -26 -50 Z" fill="#f5f9fd" opacity="0.72" />
        </>
      ) : null}
      <circle cx="-15" cy="-48" r="3.4" fill="#dfb459" />
      <circle cx="14" cy="-36" r="3.4" fill="#b42834" />
      <circle cx="3" cy="-74" r="3" fill="#f6dfa0" />
      <circle cx="-20" cy="-22" r="3.2" fill="#b42834" />
      {star ? (
        <polygon
          points="0,-131 3.2,-122 11.5,-122 4.8,-117 7.2,-109 0,-114 -7.2,-109 -4.8,-117 -11.5,-122 -3.2,-122"
          fill="#dfb459"
        />
      ) : null}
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
      <ellipse cx="0" cy="2" rx="28" ry="4.5" fill="#162420" opacity="0.1" />
      <rect x="-24" y="-32" width="48" height="32" rx="5" fill={body} />
      <rect x="-27" y="-41" width="54" height="11" rx="4" fill={body} />
      <rect x="-27" y="-41" width="54" height="11" rx="4" fill="#ffffff" opacity="0.14" />
      <rect x="-4.5" y="-41" width="9" height="41" fill={ribbon} />
      <ellipse cx="-10" cy="-48" rx="10" ry="5.5" fill="none" stroke={ribbon} strokeWidth="3.5" transform="rotate(-22 -10 -48)" />
      <ellipse cx="10" cy="-48" rx="10" ry="5.5" fill="none" stroke={ribbon} strokeWidth="3.5" transform="rotate(22 10 -48)" />
    </g>
  );
}

function Santa({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* Soft ground snow shadow */}
      <ellipse cx="0" cy="2" rx="34" ry="5.5" fill="#162420" opacity="0.12" />
      {/* Boots */}
      <ellipse cx="-12" cy="-2" rx="9" ry="5" fill="#262930" />
      <ellipse cx="12" cy="-2" rx="9" ry="5" fill="#262930" />
      {/* Cozy draped sleeves seamlessly attached to shoulders */}
      <path d="M-22 -52 C-38 -48 -46 -36 -43 -22 C-41 -17 -33 -17 -31 -22 C-33 -31 -28 -38 -18 -41 Z" fill="#9e202b" />
      <path d="M22 -54 C36 -60 44 -71 42 -82 C40 -87 32 -86 30 -81 C31 -73 26 -66 17 -62 Z" fill="#9e202b" />
      {/* Plush white sleeve cuffs & warm crimson mittens */}
      <ellipse cx="-37" cy="-20" rx="7.5" ry="4.5" fill="#fffdf9" transform="rotate(-14 -37 -20)" />
      <circle cx="-39" cy="-14" r="6.5" fill="#7c1d24" />
      <ellipse cx="36" cy="-83" rx="7.5" ry="4.5" fill="#fffdf9" transform="rotate(20 36 -83)" />
      <circle cx="38" cy="-90" r="6.5" fill="#7c1d24" />
      {/* Tailored coat body */}
      <path d="M-30 -6 C-33 -42 -21 -64 0 -64 C21 -64 33 -42 30 -6 Z" fill="#b42834" />
      {/* Plush white coat hem & center fur trim */}
      <rect x="-31" y="-11" width="62" height="8" rx="4" fill="#fffdf9" />
      <rect x="-4" y="-62" width="8" height="52" rx="3" fill="#fffdf9" />
      {/* Belt & antique gold buckle */}
      <rect x="-30" y="-23" width="60" height="8.5" rx="2" fill="#252a32" />
      <rect x="-7.5" y="-22" width="15" height="6.5" rx="2" fill="none" stroke="#dfb459" strokeWidth="2.6" />
      {/* Warm face */}
      <circle cx="0" cy="-79" r="18.5" fill="#f3cfb0" />
      {/* Soft rosy cheeks */}
      <ellipse cx="-10.5" cy="-75" rx="4" ry="2.6" fill="#e59784" opacity="0.65" />
      <ellipse cx="10.5" cy="-75" rx="4" ry="2.6" fill="#e59784" opacity="0.65" />
      {/* Full cozy scalloped beard & moustache */}
      <path d="M-19 -77 C-22 -52 -11 -40 0 -39 C11 -40 22 -52 19 -77 C12 -68 -12 -68 -19 -77 Z" fill="#fffdf9" />
      <path d="M-12 -72 C-7 -76 -2 -74 0 -71 C2 -74 7 -76 12 -72 C8 -67 3 -67 0 -69 C-3 -67 -8 -67 -12 -72 Z" fill="#f6f7f9" />
      {/* Kind twinkling eyes & button nose */}
      <circle cx="-6" cy="-83" r="2.1" fill="#242933" />
      <circle cx="6" cy="-83" r="2.1" fill="#242933" />
      <circle cx="-5.3" cy="-83.7" r="0.7" fill="#ffffff" />
      <circle cx="6.7" cy="-83.7" r="0.7" fill="#ffffff" />
      <ellipse cx="0" cy="-76.5" rx="3.4" ry="2.6" fill="#de8b76" />
      {/* Cozy tilted Santa cap with soft brim & fluffy pom-pom */}
      <path d="M-19 -90 C-10 -114 14 -117 26 -104 C31 -98 25 -91 18 -92 L-19 -92 Z" fill="#b42834" />
      <rect x="-21" y="-96" width="42" height="9" rx="4.5" fill="#fffdf9" />
      <circle cx="27" cy="-103" r="7" fill="#fffdf9" />
    </g>
  );
}

function DistantSleigh({ x, y, s = 0.7 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#607b94" opacity="0.22">
      {/* Subtle sleigh silhouette gliding across winter sky */}
      <path d="M0 16 Q16 20 34 14 L32 8 Q20 12 4 8 Z" />
      <path d="M4 18 L34 18 Q40 18 42 13" fill="none" stroke="#607b94" strokeWidth="2" strokeLinecap="round" />
      <path d="M36 12 L58 10" stroke="#607b94" strokeWidth="1" opacity="0.7" />
      {/* Two graceful reindeer silhouettes */}
      <g transform="translate(56 6)">
        <ellipse cx="8" cy="4" rx="7" ry="3.2" />
        <path d="M13 2 L17 -4 L20 -3" stroke="#607b94" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <path d="M16 -4 L15 -9 M16 -4 L19 -8" stroke="#607b94" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M3 6 L1 12 M11 6 L14 12" stroke="#607b94" strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <g transform="translate(82 3)">
        <ellipse cx="8" cy="4" rx="7" ry="3.2" />
        <path d="M13 2 L17 -4 L20 -3" stroke="#607b94" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <path d="M16 -4 L15 -9 M16 -4 L19 -8" stroke="#607b94" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M3 6 L1 12 M11 6 L14 12" stroke="#607b94" strokeWidth="1.6" strokeLinecap="round" />
      </g>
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
          <FairyLightSwag colors={["#b42834", "#dfb459", "#1e5641", "#e5a93c"]} />
          <DistantSleigh x={980} y={56} s={0.85} />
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
        <svg viewBox="0 0 1440 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          {/* Soft misty distant hills & alpine silhouettes for atmospheric depth */}
          <path d="M 0 190 L 0 144 Q 260 110 560 150 Q 920 176 1440 132 L 1440 190 Z" fill="#cfe2f2" opacity="0.45" />
          <g fill="#7fa3bc" opacity="0.2">
            <polygon points="320,162 292,118 348,118" />
            <polygon points="364,168 342,130 386,130" />
            <polygon points="1080,166 1054,122 1106,122" />
            <polygon points="1126,162 1104,128 1148,128" />
          </g>
          {/* Soft winter snowdrifts grounding the scene */}
          <path d="M 0 190 L 0 158 Q 300 132 640 162 Q 1020 184 1440 148 L 1440 190 Z" fill="#ffffff" opacity="0.88" />
          <path d="M 0 190 L 0 172 Q 420 156 840 174 Q 1160 184 1440 164 L 1440 190 Z" fill="#edf5fc" opacity="0.78" />
          {/* Left alpine vignette: snow-dusted pines + cozy Santa + gifts (all comfortably below top margin) */}
          <PineTree x={68} y={182} s={0.96} tone="#1b543f" />
          <PineTree x={136} y={184} s={0.72} tone="#286e54" star={false} />
          <Santa x={208} y={182} s={0.82} />
          <Gift x={278} y={184} s={0.72} body="#b42834" ribbon="#dfb459" />
          <Gift x={328} y={184} s={0.56} body="#1e5641" ribbon="#dfb459" />
          {/* Right alpine vignette: balanced pines & gifts */}
          <PineTree x={1372} y={182} s={0.94} tone="#1b543f" />
          <PineTree x={1302} y={184} s={0.7} tone="#286e54" star={false} />
          <Gift x={1232} y={184} s={0.72} body="#9e202b" ribbon="#fffdf9" />
          <Gift x={1182} y={184} s={0.56} body="#d4a038" ribbon="#9e202b" />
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
          <path d="M 0 165 L 0 130 Q 180 112 340 136 Q 500 152 640 126 L 640 165 Z" fill="#ffffff" opacity="0.9" />
          <PineTree x={52} y={158} s={0.78} tone="#1b543f" />
          <Santa x={126} y={156} s={0.68} />
          <Gift x={194} y={158} s={0.58} body="#b42834" ribbon="#dfb459" />
          <Gift x={462} y={158} s={0.56} body="#1e5641" ribbon="#dfb459" />
          <Gift x={514} y={158} s={0.64} body="#9e202b" ribbon="#fffdf9" />
          <PineTree x={586} y={158} s={0.76} tone="#286e54" />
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
