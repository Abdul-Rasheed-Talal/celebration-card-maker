import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ART_DIR = path.join(ROOT, "scripts", "public-domain-art");
const CARD_WIDTH = 900;
const CARD_HEIGHT = 1200;

/**
 * Curated CC0 Public Domain museum artworks (Cleveland Museum of Art Open Access)
 * with clean crop boxes that exclude museum margin borders or archival stamps.
 */
const ART_CROPS = {
  "william-morris": { file: "william-morris.jpg", cropPct: { l: 0.08, t: 0.05, w: 0.84, h: 0.90 } },
  "dutch-night": { file: "dutch-night-flowers.jpg", cropPct: { l: 0.04, t: 0.03, w: 0.92, h: 0.82 } },
  "redon-flowers": { file: "dutch-dark-floral.jpg", cropPct: { l: 0.03, t: 0.03, w: 0.94, h: 0.94 } },
  "renoir-roses": { file: "roses-painting.jpg", cropPct: { l: 0.04, t: 0.04, w: 0.92, h: 0.92 } },
  "redoute-rose": { file: "botanical-watercolor.jpg", cropPct: { l: 0.08, t: 0.05, w: 0.84, h: 0.84 } },
  "redoute-bengal": { file: "botanical-2.jpg", cropPct: { l: 0.08, t: 0.05, w: 0.84, h: 0.80 } },
  "edwards-iris": { file: "iris-woodblock.jpg", cropPct: { l: 0.08, t: 0.05, w: 0.84, h: 0.86 } },
  "islamic-gold": { file: "islamic-gold.jpg", cropPct: { l: 0.14, t: 0.08, w: 0.76, h: 0.80 } },
  "ott-brocade": { file: "gold-brocade.jpg", cropPct: { l: 0.04, t: 0.04, w: 0.92, h: 0.92 } },
  "monet-lilies": { file: "monet-garden.jpg", cropPct: { l: 0.03, t: 0.03, w: 0.94, h: 0.94 } },
  "hiroshige-snow": { file: "autumn-maple.jpg", cropPct: { l: 0.06, t: 0.05, w: 0.88, h: 0.88 } },
  "bird-blossom": { file: "japanese-bird-flower.jpg", cropPct: { l: 0.05, t: 0.08, w: 0.68, h: 0.84 } },
};

const croppedArtCache = new Map();

async function getArtBuffer(artKey, targetW, targetH) {
  const cacheKey = `${artKey}:${targetW}x${targetH}`;
  if (croppedArtCache.has(cacheKey)) {
    return croppedArtCache.get(cacheKey);
  }
  const def = ART_CROPS[artKey] ?? ART_CROPS["william-morris"];
  const filePath = path.join(ART_DIR, def.file);
  const meta = await sharp(filePath).metadata();
  const left = Math.round((meta.width ?? 800) * def.cropPct.l);
  const top = Math.round((meta.height ?? 800) * def.cropPct.t);
  const width = Math.max(100, Math.round((meta.width ?? 800) * def.cropPct.w));
  const height = Math.max(100, Math.round((meta.height ?? 800) * def.cropPct.h));

  const buf = await sharp(filePath)
    .extract({ left, top, width, height })
    .resize(targetW, targetH, { fit: "cover", position: "center" })
    .toBuffer();

  croppedArtCache.set(cacheKey, buf);
  return buf;
}

const OCCASION_THEMES = {
  "anniversary-cards": {
    headline: "Happy Anniversary",
    message: "Wishing you many more years of love, laughter, and shared memories.",
    artArch: "ott-brocade",
    artMedallion: "redoute-bengal",
    artPolaroid: "renoir-roses",
    artPrint: "redoute-bengal",
    retroBg: "#F7E9E6",
    retroBand: "#6E1D33",
    retroAccent: "#E0A44B",
    inkDark: "#2A1219",
    inkMuted: "#6B4550",
    tapeColor: "#E8C6B8",
  },
  "birthday-cards": {
    headline: "Happy Birthday",
    message: "Wishing you a joyful day and a wonderful year ahead.",
    artArch: "dutch-night",
    artMedallion: "redoute-rose",
    artPolaroid: "william-morris",
    artPrint: "redon-flowers",
    retroBg: "#FCF2DF",
    retroBand: "#114B46",
    retroAccent: "#E66D4B",
    inkDark: "#142B28",
    inkMuted: "#4C6662",
    tapeColor: "#E9C57B",
  },
  "christmas-cards": {
    headline: "Merry Christmas",
    message: "Sending warmth, peace, and joyful wishes to you and your loved ones.",
    artArch: "ott-brocade",
    artMedallion: "hiroshige-snow",
    artPolaroid: "william-morris",
    artPrint: "hiroshige-snow",
    retroBg: "#F6EFE6",
    retroBand: "#19402F",
    retroAccent: "#B8332A",
    inkDark: "#162E22",
    inkMuted: "#51665B",
    tapeColor: "#D4B374",
  },
  "congratulations-cards": {
    headline: "Congratulations",
    message: "So proud of everything you have worked for and achieved.",
    artArch: "william-morris",
    artMedallion: "redon-flowers",
    artPolaroid: "islamic-gold",
    artPrint: "redon-flowers",
    retroBg: "#EEF3F8",
    retroBand: "#1B3459",
    retroAccent: "#E2A63B",
    inkDark: "#15253D",
    inkMuted: "#4D607A",
    tapeColor: "#D8BE86",
  },
  "diwali-cards": {
    headline: "Happy Diwali",
    message: "May the festival of lights bring peace, brightness, and joy to your home.",
    artArch: "ott-brocade",
    artMedallion: "islamic-gold",
    artPolaroid: "redon-flowers",
    artPrint: "islamic-gold",
    retroBg: "#FDF2E3",
    retroBand: "#481C54",
    retroAccent: "#E89B2D",
    inkDark: "#2E1538",
    inkMuted: "#6B4E75",
    tapeColor: "#EBC073",
  },
  "easter-cards": {
    headline: "Happy Easter",
    message: "Wishing you a bright, peaceful spring filled with hope and joy.",
    artArch: "monet-lilies",
    artMedallion: "bird-blossom",
    artPolaroid: "redoute-rose",
    artPrint: "bird-blossom",
    retroBg: "#F1F6EE",
    retroBand: "#3D6B59",
    retroAccent: "#E2A856",
    inkDark: "#1E362C",
    inkMuted: "#566E64",
    tapeColor: "#D5DEC4",
  },
  "eid-cards": {
    headline: "Eid Mubarak",
    message: "Wishing you and your family peace, joy, and countless blessings.",
    artArch: "islamic-gold",
    artMedallion: "william-morris",
    artPolaroid: "islamic-gold",
    artPrint: "islamic-gold",
    retroBg: "#EFF5F1",
    retroBand: "#0E4237",
    retroAccent: "#D9A944",
    inkDark: "#102E27",
    inkMuted: "#496960",
    tapeColor: "#DFC384",
  },
  "fathers-day-cards": {
    headline: "Happy Father's Day",
    message: "Thank you for your steady care, wisdom, and encouragement every day.",
    artArch: "william-morris",
    artMedallion: "hiroshige-snow",
    artPolaroid: "william-morris",
    artPrint: "hiroshige-snow",
    retroBg: "#EEF2F4",
    retroBand: "#1F3547",
    retroAccent: "#C88E41",
    inkDark: "#1A2B38",
    inkMuted: "#526573",
    tapeColor: "#C5D2DB",
  },
  "freedom-day-cards": {
    headline: "Happy Freedom Day",
    message: "Celebrating heritage, unity, and bright hopes for the future.",
    artArch: "william-morris",
    artMedallion: "islamic-gold",
    artPolaroid: "redon-flowers",
    artPrint: "bird-blossom",
    retroBg: "#EFF6F1",
    retroBand: "#144736",
    retroAccent: "#D4A13B",
    inkDark: "#132E25",
    inkMuted: "#4C695E",
    tapeColor: "#C8DEC9",
  },
  "get-well-cards": {
    headline: "Get Well Soon",
    message: "Thinking of you and wishing you gentle rest and brighter days ahead.",
    artArch: "monet-lilies",
    artMedallion: "redoute-rose",
    artPolaroid: "bird-blossom",
    artPrint: "bird-blossom",
    retroBg: "#EFF6F4",
    retroBand: "#2C635A",
    retroAccent: "#DF9E52",
    inkDark: "#1B332F",
    inkMuted: "#526E69",
    tapeColor: "#CCE0D8",
  },
  "graduation-cards": {
    headline: "Happy Graduation",
    message: "Congratulations on reaching this remarkable milestone. Best wishes for what comes next.",
    artArch: "dutch-night",
    artMedallion: "islamic-gold",
    artPolaroid: "william-morris",
    artPrint: "redon-flowers",
    retroBg: "#F1F2F7",
    retroBand: "#1C294A",
    retroAccent: "#DFA83E",
    inkDark: "#162038",
    inkMuted: "#4F5A73",
    tapeColor: "#D8C28B",
  },
  "halloween-cards": {
    headline: "Happy Halloween",
    message: "Wishing you a wonderfully spooky night full of treats and fun.",
    artArch: "dutch-night",
    artMedallion: "redon-flowers",
    artPolaroid: "dutch-night",
    artPrint: "dutch-night",
    retroBg: "#F7EFE6",
    retroBand: "#2C1B3D",
    retroAccent: "#E2782E",
    inkDark: "#251733",
    inkMuted: "#615070",
    tapeColor: "#E6AD75",
  },
  "mothers-day-cards": {
    headline: "Happy Mother's Day",
    message: "Sending love and heartfelt gratitude for all the warmth you share.",
    artArch: "renoir-roses",
    artMedallion: "redoute-bengal",
    artPolaroid: "redoute-rose",
    artPrint: "redoute-rose",
    retroBg: "#FAF0F1",
    retroBand: "#783148",
    retroAccent: "#D99F54",
    inkDark: "#331821",
    inkMuted: "#73505C",
    tapeColor: "#E8C5CC",
  },
  "new-baby-cards": {
    headline: "Welcome Little One",
    message: "Wishing your growing family gentle days and endless joyful moments.",
    artArch: "monet-lilies",
    artMedallion: "bird-blossom",
    artPolaroid: "monet-lilies",
    artPrint: "bird-blossom",
    retroBg: "#F1F5F8",
    retroBand: "#375D73",
    retroAccent: "#D9A85B",
    inkDark: "#1E3340",
    inkMuted: "#58707E",
    tapeColor: "#CEDEE6",
  },
  "new-year-cards": {
    headline: "Happy New Year",
    message: "Wishing you health, clarity, and joyful beginnings in the year ahead.",
    artArch: "hiroshige-snow",
    artMedallion: "islamic-gold",
    artPolaroid: "hiroshige-snow",
    artPrint: "islamic-gold",
    retroBg: "#F1F2F7",
    retroBand: "#182442",
    retroAccent: "#E3B34C",
    inkDark: "#141D33",
    inkMuted: "#505B73",
    tapeColor: "#DFC88E",
  },
  "sympathy-cards": {
    headline: "With Deepest Sympathy",
    message: "Holding you close in our thoughts and sending heartfelt care and comfort.",
    artArch: "monet-lilies",
    artMedallion: "edwards-iris",
    artPolaroid: "edwards-iris",
    artPrint: "edwards-iris",
    retroBg: "#F3F4F3",
    retroBand: "#39484F",
    retroAccent: "#B39B6D",
    inkDark: "#242E33",
    inkMuted: "#5E6B70",
    tapeColor: "#CFD6D6",
  },
  "thanksgiving-cards": {
    headline: "Happy Thanksgiving",
    message: "Wishing you a warm table, grateful moments, and time with those you love.",
    artArch: "redon-flowers",
    artMedallion: "renoir-roses",
    artPolaroid: "ott-brocade",
    artPrint: "redon-flowers",
    retroBg: "#FAF1E6",
    retroBand: "#5E2E1A",
    retroAccent: "#D99438",
    inkDark: "#331A0F",
    inkMuted: "#705142",
    tapeColor: "#E3BC88",
  },
  "thank-you-cards": {
    headline: "Thank You",
    message: "Your kindness and thoughtfulness truly mean more than words can say.",
    artArch: "william-morris",
    artMedallion: "redoute-rose",
    artPolaroid: "bird-blossom",
    artPrint: "redoute-rose",
    retroBg: "#EFF6F2",
    retroBand: "#174A40",
    retroAccent: "#D69F42",
    inkDark: "#152E29",
    inkMuted: "#4D6963",
    tapeColor: "#C8DED4",
  },
  "thinking-of-you-cards": {
    headline: "Thinking of You",
    message: "Just a warm note to let you know you are on my mind today.",
    artArch: "monet-lilies",
    artMedallion: "edwards-iris",
    artPolaroid: "monet-lilies",
    artPrint: "monet-lilies",
    retroBg: "#EFF4F7",
    retroBand: "#2C4B5E",
    retroAccent: "#CFA152",
    inkDark: "#1C2E38",
    inkMuted: "#546975",
    tapeColor: "#C9DAE3",
  },
  "valentines-day-cards": {
    headline: "Happy Valentine's Day",
    message: "Sending all my love and appreciation to you today and always.",
    artArch: "dutch-night",
    artMedallion: "redoute-bengal",
    artPolaroid: "ott-brocade",
    artPrint: "redoute-bengal",
    retroBg: "#FCEEEF",
    retroBand: "#7D1B30",
    retroAccent: "#E09C52",
    inkDark: "#38121B",
    inkMuted: "#754853",
    tapeColor: "#EBBDC6",
  },
  "wedding-cards": {
    headline: "Happy Wedding Day",
    message: "Wishing you a lifetime of love, partnership, and unforgettable moments.",
    artArch: "renoir-roses",
    artMedallion: "redoute-rose",
    artPolaroid: "redoute-bengal",
    artPrint: "redoute-bengal",
    retroBg: "#F7F4EE",
    retroBand: "#264238",
    retroAccent: "#CFA24C",
    inkDark: "#1B2E27",
    inkMuted: "#586B64",
    tapeColor: "#DFD4BC",
  },
};

function buildWindowClipSvg(photoWindow) {
  const x = (photoWindow.x / 100) * CARD_WIDTH;
  const y = (photoWindow.y / 100) * CARD_HEIGHT;
  const w = (photoWindow.width / 100) * CARD_WIDTH;
  const h = (photoWindow.height / 100) * CARD_HEIGHT;
  const cx = x + w / 2;
  const cy = y + h / 2;

  if (photoWindow.shape === "arch") {
    const r = Math.min(w / 2, h);
    return `<path d="M ${x} ${y + h} L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} L ${x + w} ${y + h} Z" />`;
  }
  if (photoWindow.shape === "circle") {
    const r = Math.min(w, h) / 2;
    return `<circle cx="${cx}" cy="${cy}" r="${r}" />`;
  }
  const rx = Math.min(w, h) * ((photoWindow.radius ?? 4) / 100);
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" />`;
}

function scallopPath(x, y, w, h, step = 36, r = 16) {
  let d = `M ${x} ${y}`;
  for (let px = x; px < x + w - 1; px += step) {
    const nx = Math.min(x + w, px + step);
    d += ` A ${r} ${r} 0 0 1 ${nx} ${y}`;
  }
  for (let py = y; py < y + h - 1; py += step) {
    const ny = Math.min(y + h, py + step);
    d += ` A ${r} ${r} 0 0 1 ${x + w} ${ny}`;
  }
  for (let px = x + w; px > x + 1; px -= step) {
    const nx = Math.max(x, px - step);
    d += ` A ${r} ${r} 0 0 1 ${nx} ${y + h}`;
  }
  for (let py = y + h; py > y + 1; py -= step) {
    const ny = Math.max(y, py - step);
    d += ` A ${r} ${r} 0 0 1 ${x} ${ny}`;
  }
  return d + " Z";
}

const STYLE_DEFS = [
  {
    index: 1,
    slug: "ornate-floral-frame",
    label: "Luminous Floral Arch",
    photoWindow: { x: 19, y: 16, width: 62, height: 50, shape: "arch" },
    photoLegacy: { x: 50, y: 41, width: 62, height: 50, shape: "oval" },
    texts: (theme) => [
      { key: "title", default: theme.headline, x: 50, y: 5.5, font: "Playfair Display", size: 50, color: "#FFF8EC", align: "center" },
      { key: "name", default: "Recipient Name", x: 50, y: 72.5, font: "Playfair Display", size: 40, color: "#F4D484", align: "center" },
      { key: "message", default: theme.message, x: 50, y: 80.5, font: "Inter", size: 23, color: "#F6F3EC", align: "center" },
      { key: "date", default: "", x: 50, y: 90.5, font: "Inter", size: 18, color: "#E6CFA0", align: "center" },
    ],
  },
  {
    index: 2,
    slug: "gold-portrait-frame",
    label: "Botanical Watercolor Medallion",
    photoWindow: { x: 22, y: 20, width: 56, height: 42, shape: "circle" },
    photoLegacy: { x: 50, y: 41, width: 56, height: 42, shape: "circle" },
    texts: (theme) => [
      { key: "title", default: theme.headline, x: 50, y: 7.5, font: "Playfair Display", size: 46, color: theme.inkDark, align: "center" },
      { key: "name", default: "Recipient Name", x: 50, y: 69.5, font: "Playfair Display", size: 39, color: theme.retroBand, align: "center" },
      { key: "message", default: theme.message, x: 50, y: 77.8, font: "Inter", size: 22, color: theme.inkMuted, align: "center" },
      { key: "date", default: "", x: 50, y: 87.5, font: "Inter", size: 17, color: theme.inkMuted, align: "center" },
    ],
  },
  {
    index: 3,
    slug: "botanical-photo",
    label: "Polaroid Scrapbook Collage",
    photoWindow: { x: 16, y: 17, width: 68, height: 48, radius: 2, shape: "rounded-rect" },
    photoLegacy: { x: 50, y: 41, width: 68, height: 48, shape: "rounded" },
    texts: (theme) => [
      { key: "title", default: theme.headline, x: 50, y: 6.2, font: "Playfair Display", size: 46, color: "#FFFDF8", align: "center" },
      { key: "name", default: "Recipient Name", x: 50, y: 70.5, font: "Playfair Display", size: 38, color: theme.inkDark, align: "center" },
      { key: "message", default: theme.message, x: 50, y: 78.8, font: "Inter", size: 22, color: theme.inkMuted, align: "center" },
      { key: "date", default: "", x: 50, y: 88.5, font: "Inter", size: 17, color: theme.inkMuted, align: "center" },
    ],
  },
  {
    index: 4,
    slug: "classic-photo-border",
    label: "Retro Scallop Editorial",
    photoWindow: { x: 17, y: 19, width: 66, height: 46, radius: 5, shape: "rounded-rect" },
    photoLegacy: { x: 50, y: 42, width: 66, height: 46, shape: "rounded" },
    texts: (theme) => [
      { key: "title", default: theme.headline, x: 50, y: 6.8, font: "Playfair Display", size: 48, color: "#FFFDF8", align: "center" },
      { key: "name", default: "Recipient Name", x: 50, y: 71.5, font: "Playfair Display", size: 40, color: theme.retroBand, align: "center" },
      { key: "message", default: theme.message, x: 50, y: 79.8, font: "Inter", size: 23, color: theme.inkDark, align: "center" },
      { key: "date", default: "", x: 50, y: 89.8, font: "Inter", size: 18, color: theme.inkMuted, align: "center" },
    ],
  },
  {
    index: 5,
    slug: "celebration-portrait",
    label: "Museum Fine-Art Print",
    photoWindow: null,
    photoLegacy: { x: 50, y: 45, width: 60, height: 44, shape: "oval" },
    texts: (theme) => [
      { key: "title", default: theme.headline, x: 50, y: 62.5, font: "Playfair Display", size: 50, color: theme.inkDark, align: "center" },
      { key: "name", default: "Recipient Name", x: 50, y: 72.5, font: "Playfair Display", size: 38, color: theme.retroBand, align: "center" },
      { key: "message", default: theme.message, x: 50, y: 80.8, font: "Inter", size: 22, color: theme.inkMuted, align: "center" },
      { key: "date", default: "", x: 50, y: 90.2, font: "Inter", size: 17, color: theme.inkMuted, align: "center" },
    ],
  },
];

async function renderCardComposite(style, theme) {
  const W = CARD_WIDTH;
  const H = CARD_HEIGHT;

  // STYLE 1: Moody Masterpiece Floral Backdrop + Frosted Deep Header/Footer + Gold Arch Frame
  if (style.index === 1) {
    const bgArt = await getArtBuffer(theme.artArch, W, H);
    const win = style.photoWindow;
    const x = (win.x / 100) * W;
    const y = (win.y / 100) * H;
    const w = (win.width / 100) * W;
    const h = (win.height / 100) * H;
    const r = w / 2;
    const archPath = `M ${x} ${y + h} L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} L ${x + w} ${y + h} Z`;
    const outerPad = 14;
    const outerArch = `M ${x - outerPad} ${y + h + outerPad} L ${x - outerPad} ${y + r} A ${r + outerPad} ${r + outerPad} 0 0 1 ${x + w + outerPad} ${y + r} L ${x + w + outerPad} ${y + h + outerPad} Z`;

    const svgLayer = Buffer.from(`
      <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
        <defs>
          <linearGradient id="topScrim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0C1311" stop-opacity="0.74"/>
            <stop offset="100%" stop-color="#0C1311" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="botScrim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0C1311" stop-opacity="0"/>
            <stop offset="28%" stop-color="#0C1311" stop-opacity="0.82"/>
            <stop offset="100%" stop-color="#0C1311" stop-opacity="0.92"/>
          </linearGradient>
          <linearGradient id="goldLeaf" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F7E2A6"/>
            <stop offset="50%" stop-color="#D4A64A"/>
            <stop offset="100%" stop-color="#A67B28"/>
          </linearGradient>
        </defs>
        <rect width="${W}" height="240" fill="url(#topScrim)"/>
        <rect y="720" width="${W}" height="480" fill="url(#botScrim)"/>
        <rect x="28" y="28" width="${W - 56}" height="${H - 56}" rx="12" fill="none" stroke="url(#goldLeaf)" stroke-width="2.4" opacity="0.85"/>
        <path d="${archPath}" fill="#EFECE4"/>
        <path d="${outerArch}" fill="none" stroke="url(#goldLeaf)" stroke-width="2" opacity="0.72"/>
        <path d="${archPath}" fill="none" stroke="url(#goldLeaf)" stroke-width="7"/>
        <line x1="${W / 2 - 90}" y1="${y + h + 34}" x2="${W / 2 + 90}" y2="${y + h + 34}" stroke="url(#goldLeaf)" stroke-width="1.6" opacity="0.85"/>
        <polygon points="${W / 2},${y + h + 28} ${W / 2 + 6},${y + h + 34} ${W / 2},${y + h + 40} ${W / 2 - 6},${y + h + 34}" fill="#F4D484"/>
      </svg>
    `);

    return sharp(bgArt)
      .modulate({ saturation: 1.06, brightness: 0.88 })
      .composite([{ input: svgLayer }])
      .png()
      .toBuffer();
  }

  // STYLE 2: Hand-Painted Botanical Watercolor Full-Bleed Art + Crisp Gold Circular Medallion + Warm Caption Plaque
  if (style.index === 2) {
    const bgArt = await getArtBuffer(theme.artMedallion, W, H);
    const win = style.photoWindow;
    const x = (win.x / 100) * W;
    const y = (win.y / 100) * H;
    const w = (win.width / 100) * W;
    const h = (win.height / 100) * H;
    const cx = x + w / 2;
    const cy = y + h / 2;
    const r = Math.min(w, h) / 2;

    const svgLayer = Buffer.from(`
      <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
        <defs>
          <linearGradient id="goldLeaf" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F2D794"/>
            <stop offset="50%" stop-color="#C99A3F"/>
            <stop offset="100%" stop-color="#9A7127"/>
          </linearGradient>
        </defs>
        <!-- Crisp hairline outer border letting full-bleed hand-painted watercolor shine -->
        <rect x="28" y="28" width="${W - 56}" height="${H - 56}" rx="14" fill="none" stroke="url(#goldLeaf)" stroke-width="2.4" opacity="0.88"/>
        <!-- Soft frosted ivory header pill for crisp headline legibility -->
        <rect x="96" y="64" width="${W - 192}" height="106" rx="53" fill="#FFFDF8" fill-opacity="0.88" stroke="url(#goldLeaf)" stroke-width="1.6"/>
        <!-- Soft frosted ivory lower caption plaque -->
        <rect x="64" y="796" width="${W - 128}" height="328" rx="22" fill="#FFFDF8" fill-opacity="0.91" stroke="url(#goldLeaf)" stroke-width="1.8"/>
        <!-- Halo & Gold Medallion Ring -->
        <circle cx="${cx}" cy="${cy}" r="${r + 22}" fill="#FFFDF8" fill-opacity="0.62"/>
        <circle cx="${cx}" cy="${cy}" r="${r + 16}" fill="none" stroke="url(#goldLeaf)" stroke-width="1.6" stroke-dasharray="4 7"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="#EFECE4"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="url(#goldLeaf)" stroke-width="7.5"/>
        <line x1="${W / 2 - 85}" y1="818" x2="${W / 2 + 85}" y2="818" stroke="url(#goldLeaf)" stroke-width="1.6"/>
        <circle cx="${W / 2}" cy="818" r="4" fill="${theme.retroAccent}"/>
      </svg>
    `);

    return sharp(bgArt)
      .composite([{ input: svgLayer }])
      .png()
      .toBuffer();
  }

  // STYLE 3: Polaroid Scrapbook Photo Card pinned with translucent Washi Tape on Painted Art Backdrop
  if (style.index === 3) {
    const bgArt = await getArtBuffer(theme.artPolaroid, W, H);
    const win = style.photoWindow;
    const x = (win.x / 100) * W;
    const y = (win.y / 100) * H;
    const w = (win.width / 100) * W;
    const h = (win.height / 100) * H;
    const rx = Math.min(w, h) * ((win.radius ?? 2) / 100);

    const svgLayer = Buffer.from(`
      <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
        <defs>
          <linearGradient id="topWash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#141E1B" stop-opacity="0.62"/>
            <stop offset="100%" stop-color="#141E1B" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <rect width="${W}" height="210" fill="url(#topWash)"/>
        <!-- Soft drop shadow behind Polaroid paper card -->
        <rect x="108" y="172" width="704" height="946" rx="14" fill="#101815" fill-opacity="0.24"/>
        <!-- Tactile white Polaroid / Instax paper card -->
        <rect x="96" y="160" width="708" height="948" rx="12" fill="#FFFDF9" stroke="#E8E3D8" stroke-width="2"/>
        <!-- Photo opening -->
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#EAE6DC" stroke="#DCD6C8" stroke-width="2"/>
        <!-- Realistic translucent Washi Tape strips pinning top-left & top-right corners -->
        <g transform="translate(132, 146) rotate(-24)">
          <rect x="-78" y="-22" width="156" height="44" rx="3" fill="${theme.tapeColor}" fill-opacity="0.82"/>
          <line x1="-70" y1="-10" x2="70" y2="-10" stroke="#FFFFFF" stroke-opacity="0.32" stroke-width="2"/>
          <line x1="-70" y1="10" x2="70" y2="10" stroke="#FFFFFF" stroke-opacity="0.32" stroke-width="2"/>
        </g>
        <g transform="translate(768, 146) rotate(24)">
          <rect x="-78" y="-22" width="156" height="44" rx="3" fill="${theme.tapeColor}" fill-opacity="0.82"/>
          <line x1="-70" y1="-10" x2="70" y2="-10" stroke="#FFFFFF" stroke-opacity="0.32" stroke-width="2"/>
          <line x1="-70" y1="10" x2="70" y2="10" stroke="#FFFFFF" stroke-opacity="0.32" stroke-width="2"/>
        </g>
        <!-- Subtle rule above Polaroid caption -->
        <line x1="${W / 2 - 58}" y1="${y + h + 32}" x2="${W / 2 + 58}" y2="${y + h + 32}" stroke="${theme.retroAccent}" stroke-width="2.4" stroke-linecap="round"/>
      </svg>
    `);

    return sharp(bgArt)
      .modulate({ saturation: 1.05, brightness: 0.94 })
      .composite([{ input: svgLayer }])
      .png()
      .toBuffer();
  }

  // STYLE 4: Bold Modern Retro Color-Block & Scalloped Editorial Poster Card
  if (style.index === 4) {
    const win = style.photoWindow;
    const x = (win.x / 100) * W;
    const y = (win.y / 100) * H;
    const w = (win.width / 100) * W;
    const h = (win.height / 100) * H;
    const rx = Math.min(w, h) * ((win.radius ?? 5) / 100);
    const scallops = scallopPath(46, 46, W - 92, H - 92, 52, 22);

    const svg = Buffer.from(`
      <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
        <rect width="${W}" height="${H}" fill="${theme.retroBand}"/>
        <!-- Bold scalloped cream poster sheet -->
        <path d="${scallops}" fill="${theme.retroBg}"/>
        <!-- High-impact top color-block header pill -->
        <rect x="92" y="58" width="${W - 184}" height="126" rx="63" fill="${theme.retroBand}"/>
        <!-- Retro sunburst accent badges -->
        <circle cx="118" cy="121" r="14" fill="${theme.retroAccent}"/>
        <circle cx="${W - 118}" cy="121" r="14" fill="${theme.retroAccent}"/>
        <!-- Offset retro pop shadow behind photo frame -->
        <rect x="${x + 14}" y="${y + 14}" width="${w}" height="${h}" rx="${rx}" fill="${theme.retroAccent}"/>
        <!-- Crisp gallery white photo frame -->
        <rect x="${x - 10}" y="${y - 10}" width="${w + 20}" height="${h + 20}" rx="${rx + 8}" fill="#FFFFFF" stroke="${theme.retroBand}" stroke-width="3.5"/>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#EAE6DC"/>
        <!-- Decorative retro divider dots -->
        <circle cx="${W / 2 - 26}" cy="${y + h + 42}" r="5" fill="${theme.retroAccent}"/>
        <circle cx="${W / 2}" cy="${y + h + 42}" r="7" fill="${theme.retroBand}"/>
        <circle cx="${W / 2 + 26}" cy="${y + h + 42}" r="5" fill="${theme.retroAccent}"/>
      </svg>
    `);

    return sharp(svg).png().toBuffer();
  }

  // STYLE 5: Museum Fine-Art Gallery Print Card (No Photo Required — Real Human Painting Inset!)
  const printW = 700;
  const printH = 610;
  const printX = Math.round((W - printW) / 2);
  const printY = 86;
  const fineArtPrint = await getArtBuffer(theme.artPrint, printW, printH);

  const baseMatSvg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <defs>
        <radialGradient id="cottonPaper" cx="50%" cy="40%" r="75%">
          <stop offset="0%" stop-color="#FFFDF9"/>
          <stop offset="100%" stop-color="#F2ECE0"/>
        </radialGradient>
        <linearGradient id="goldRule" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#D4A64A" stop-opacity="0.2"/>
          <stop offset="50%" stop-color="#C89A3D" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#D4A64A" stop-opacity="0.2"/>
        </linearGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#cottonPaper)"/>
      <rect x="34" y="34" width="${W - 68}" height="${H - 68}" rx="10" fill="none" stroke="${theme.retroBand}" stroke-opacity="0.22" stroke-width="1.6"/>
      <!-- Soft recessed bevel shadow behind the museum print -->
      <rect x="${printX - 6}" y="${printY - 6}" width="${printW + 12}" height="${printH + 12}" rx="4" fill="#1A1E1C" fill-opacity="0.12"/>
      <rect x="${printX - 2}" y="${printY - 2}" width="${printW + 4}" height="${printH + 4}" rx="2" fill="#FFFFFF"/>
      <!-- Editorial hairline rule separating fine-art print from typography -->
      <rect x="${W / 2 - 140}" y="726" width="280" height="2" fill="url(#goldRule)"/>
    </svg>
  `);

  const topFrameSvg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <rect x="${printX}" y="${printY}" width="${printW}" height="${printH}" fill="none" stroke="#C8A252" stroke-width="3" opacity="0.85"/>
    </svg>
  `);

  return sharp(baseMatSvg)
    .composite([
      { input: fineArtPrint, left: printX, top: printY },
      { input: topFrameSvg, left: 0, top: 0 },
    ])
    .png()
    .toBuffer();
}

async function generateCardAsset(style, theme, categorySlug, occasionEvent, templateId) {
  const compositePng = await renderCardComposite(style, theme);

  const publicDir = path.join(ROOT, "public", "templates", categorySlug);
  await mkdir(publicDir, { recursive: true });
  const webpPath = path.join(publicDir, `${templateId}.webp`);
  const overlayPath = path.join(publicDir, `${templateId}-overlay.png`);

  // 1. Crisp WebP background (gallery & preview fallback)
  await sharp(compositePng)
    .webp({ quality: 84, effort: 5 })
    .toFile(webpPath);

  // 2. Exact-pixel alpha-masked overlay PNG for live photo framing & HD export
  if (style.photoWindow) {
    const clipMarkup = buildWindowClipSvg(style.photoWindow);
    const maskSvg = Buffer.from(`
      <svg xmlns="http://www.w3.org/2000/svg" width="${CARD_WIDTH}" height="${CARD_HEIGHT}" viewBox="0 0 ${CARD_WIDTH} ${CARD_HEIGHT}">
        <rect width="${CARD_WIDTH}" height="${CARD_HEIGHT}" fill="white"/>
        <g fill="black">${clipMarkup}</g>
      </svg>
    `);

    const [alphaBuf, { data: srcBuf, info }] = await Promise.all([
      sharp(maskSvg).resize(CARD_WIDTH, CARD_HEIGHT, { fit: "fill" }).extractChannel(0).raw().toBuffer(),
      sharp(compositePng).removeAlpha().raw().toBuffer({ resolveWithObject: true }),
    ]);

    const overlay = Buffer.alloc(CARD_WIDTH * CARD_HEIGHT * 4);
    for (let i = 0; i < CARD_WIDTH * CARD_HEIGHT; i += 1) {
      const s = i * info.channels;
      const o = i * 4;
      overlay[o] = srcBuf[s];
      overlay[o + 1] = srcBuf[s + 1];
      overlay[o + 2] = srcBuf[s + 2];
      overlay[o + 3] = alphaBuf[i];
    }

    await sharp(overlay, { raw: { width: CARD_WIDTH, height: CARD_HEIGHT, channels: 4 } })
      .png({ compressionLevel: 9, palette: true, quality: 92 })
      .toFile(overlayPath);
  } else {
    await sharp(compositePng)
      .png({ compressionLevel: 9, palette: true, quality: 92 })
      .toFile(overlayPath);
  }

  // 3. Updated template JSON metadata
  const templateJson = {
    id: templateId,
    occasion: occasionEvent,
    category: categorySlug,
    title: `${occasionEvent} ${style.label} Card`,
    isPremium: false,
    background: `/templates/${categorySlug}/${templateId}.webp`,
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    texts: style.texts(theme),
    photo: style.photoLegacy,
    photoWindow: style.photoWindow,
    alt: `${occasionEvent} ${style.label.toLowerCase()} greeting card template${style.photoWindow ? " with custom photo frame" : " featuring museum fine-art print"}`,
  };

  const dataDir = path.join(ROOT, "data", "templates", categorySlug);
  await mkdir(dataDir, { recursive: true });
  await writeFile(
    path.join(dataDir, `${templateId}.json`),
    `${JSON.stringify(templateJson, null, 2)}\n`,
    "utf8",
  );
}

async function main() {
  const categories = JSON.parse(
    await readFile(path.join(ROOT, "data", "content", "categories.json"), "utf8"),
  );

  const onlyStyle = process.argv[2] ? Number(process.argv[2]) : null;
  let count = 0;
  for (const category of categories) {
    const theme = OCCASION_THEMES[category.slug];
    if (!theme) throw new Error(`Missing theme definition for ${category.slug}`);
    const occasionSlug = category.slug.replace(/-cards$/, "");
    const stylesToRun = onlyStyle
      ? STYLE_DEFS.filter((s) => s.index === onlyStyle)
      : STYLE_DEFS;
    await Promise.all(
      stylesToRun.map((style) => {
        const templateId = `${occasionSlug}-${style.slug}-${String(style.index).padStart(2, "0")}`;
        count += 1;
        return generateCardAsset(style, theme, category.slug, category.event, templateId);
      }),
    );
  }

  console.log(`Generated ${count} unique museum-grade & trend-led card templates!`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
