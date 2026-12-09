import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { renderOccasionArt } from "./occasion-motifs.mjs";

const ROOT = process.cwd();
const ART_DIR = path.join(ROOT, "scripts", "public-domain-art");

/**
 * Curated CC0 Public Domain museum artworks (Cleveland Museum of Art Open Access)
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
  "peony-silk": { file: "peony-silk.jpg", cropPct: { l: 0.05, t: 0.30, w: 0.90, h: 0.62 } },
  "silk-kaftan": { file: "gold-silk-floral.jpg", cropPct: { l: 0.14, t: 0.06, w: 0.70, h: 0.88 } },
};

const croppedArtCache = new Map();

async function getArtBuffer(artKey, targetW, targetH) {
  const cacheKey = `${artKey}:${targetW}x${targetH}`;
  if (croppedArtCache.has(cacheKey)) return croppedArtCache.get(cacheKey);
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
    arts: ["ott-brocade", "redoute-bengal", "renoir-roses", "silk-kaftan", "peony-silk"],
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
    arts: ["dutch-night", "redoute-rose", "william-morris", "redon-flowers", "peony-silk"],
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
    arts: ["ott-brocade", "hiroshige-snow", "william-morris", "silk-kaftan", "dutch-night"],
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
    arts: ["william-morris", "redon-flowers", "islamic-gold", "silk-kaftan", "peony-silk"],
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
    arts: ["ott-brocade", "islamic-gold", "redon-flowers", "silk-kaftan", "peony-silk"],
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
    arts: ["monet-lilies", "bird-blossom", "redoute-rose", "peony-silk", "edwards-iris"],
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
    arts: ["islamic-gold", "william-morris", "silk-kaftan", "peony-silk", "ott-brocade"],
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
    arts: ["william-morris", "hiroshige-snow", "edwards-iris", "redon-flowers", "islamic-gold"],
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
    arts: ["william-morris", "islamic-gold", "redon-flowers", "bird-blossom", "peony-silk"],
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
    arts: ["monet-lilies", "redoute-rose", "bird-blossom", "peony-silk", "edwards-iris"],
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
    arts: ["dutch-night", "islamic-gold", "william-morris", "redon-flowers", "silk-kaftan"],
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
    arts: ["dutch-night", "redon-flowers", "silk-kaftan", "ott-brocade", "hiroshige-snow"],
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
    arts: ["renoir-roses", "redoute-bengal", "redoute-rose", "peony-silk", "monet-lilies"],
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
    arts: ["monet-lilies", "bird-blossom", "peony-silk", "redoute-rose", "edwards-iris"],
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
    arts: ["hiroshige-snow", "islamic-gold", "dutch-night", "silk-kaftan", "redon-flowers"],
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
    arts: ["monet-lilies", "edwards-iris", "peony-silk", "bird-blossom", "hiroshige-snow"],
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
    arts: ["redon-flowers", "renoir-roses", "ott-brocade", "dutch-night", "peony-silk"],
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
    arts: ["william-morris", "redoute-rose", "bird-blossom", "peony-silk", "monet-lilies"],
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
    arts: ["monet-lilies", "edwards-iris", "peony-silk", "bird-blossom", "redoute-rose"],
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
    arts: ["dutch-night", "redoute-bengal", "ott-brocade", "renoir-roses", "silk-kaftan"],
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
    arts: ["renoir-roses", "redoute-rose", "redoute-bengal", "peony-silk", "monet-lilies"],
    retroBg: "#F7F4EE",
    retroBand: "#264238",
    retroAccent: "#CFA24C",
    inkDark: "#1B2E27",
    inkMuted: "#586B64",
    tapeColor: "#DFD4BC",
  },
  "baby-shower-cards": {
    headline: "Baby Shower",
    message: "Wishing you peaceful days and endless cuddles with your little one.",
    arts: ["peony-silk", "monet-lilies", "bird-blossom", "redoute-rose", "edwards-iris"],
    retroBg: "#F4F7FA",
    retroBand: "#3A6073",
    retroAccent: "#E0A863",
    inkDark: "#1E333E",
    inkMuted: "#5A707C",
    tapeColor: "#D3E2EA",
  },
  "engagement-cards": {
    headline: "Happy Engagement",
    message: "Congratulations on your engagement! Wishing you a lifetime of love and laughter.",
    arts: ["silk-kaftan", "peony-silk", "redoute-bengal", "renoir-roses", "ott-brocade"],
    retroBg: "#FAF1F0",
    retroBand: "#6C2136",
    retroAccent: "#D9A44C",
    inkDark: "#2E131B",
    inkMuted: "#6E4A54",
    tapeColor: "#E8C6C2",
  },
  "ramadan-cards": {
    headline: "Ramadan Mubarak",
    message: "May this blessed month bring peace, clarity, and abundant blessings to your home.",
    arts: ["islamic-gold", "silk-kaftan", "william-morris", "ott-brocade", "peony-silk"],
    retroBg: "#EFF5F2",
    retroBand: "#0E3D36",
    retroAccent: "#DCA943",
    inkDark: "#102B26",
    inkMuted: "#496660",
    tapeColor: "#DFC382",
  },
  "retirement-cards": {
    headline: "Happy Retirement",
    message: "Thank you for years of dedication and kindness. Enjoy your well-earned next chapter!",
    arts: ["william-morris", "hiroshige-snow", "redon-flowers", "edwards-iris", "islamic-gold"],
    retroBg: "#F3F5F2",
    retroBand: "#22384A",
    retroAccent: "#CC9642",
    inkDark: "#1A2B38",
    inkMuted: "#536573",
    tapeColor: "#CCD7DE",
  },
};

function buildWindowClipSvg(photoWindow, cardW, cardH) {
  const x = (photoWindow.x / 100) * cardW;
  const y = (photoWindow.y / 100) * cardH;
  const w = (photoWindow.width / 100) * cardW;
  const h = (photoWindow.height / 100) * cardH;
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
  if (photoWindow.shape === "oval") {
    return `<ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" />`;
  }
  const rx = Math.min(w, h) * ((photoWindow.radius ?? 4) / 100);
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" />`;
}

function scallopPath(x, y, w, h, step = 52, r = 22) {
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

const darkPortraitTexts = (theme, titleY = 5.5, nameY = 72.5, msgY = 80.5, dateY = 90.5) => [
  { key: "title", default: theme.headline, x: 50, y: titleY, font: "Playfair Display", size: 50, color: "#FFF8EC", align: "center" },
  { key: "name", default: "Recipient Name", x: 50, y: nameY, font: "Playfair Display", size: 40, color: "#F4D484", align: "center" },
  { key: "message", default: theme.message, x: 50, y: msgY, font: "Inter", size: 23, color: "#F6F3EC", align: "center" },
  { key: "date", default: "", x: 50, y: dateY, font: "Inter", size: 18, color: "#E6CFA0", align: "center" },
];

const lightPortraitTexts = (theme, titleY = 7.2, nameY = 70.5, msgY = 78.8, dateY = 88.5) => [
  { key: "title", default: theme.headline, x: 50, y: titleY, font: "Playfair Display", size: 46, color: theme.inkDark, align: "center" },
  { key: "name", default: "Recipient Name", x: 50, y: nameY, font: "Playfair Display", size: 39, color: theme.retroBand, align: "center" },
  { key: "message", default: theme.message, x: 50, y: msgY, font: "Inter", size: 22, color: theme.inkMuted, align: "center" },
  { key: "date", default: "", x: 50, y: dateY, font: "Inter", size: 17, color: theme.inkMuted, align: "center" },
];

/**
 * 20 genuinely distinct template definitions per occasion (500 templates across 25 occasions!)
 * Preserves existing slugs 01–07 for zero broken SEO URLs, and adds 13 rich new designs 08–20.
 */
const STYLE_DEFS = [
  // --- Existing preserved slugs (01–07) ---
  { index: 1, slug: "ornate-floral-frame", label: "Luminous Floral Arch", layout: "portrait", width: 900, height: 1200, photoWindow: { x: 19, y: 16, width: 62, height: 50, shape: "arch" }, variant: "arch-dark", artIdx: 0, texts: (t) => darkPortraitTexts(t) },
  { index: 2, slug: "gold-portrait-frame", label: "Botanical Watercolor Medallion", layout: "portrait", width: 900, height: 1200, photoWindow: { x: 22, y: 20, width: 56, height: 42, shape: "circle" }, variant: "medallion-art", artIdx: 1, texts: (t) => lightPortraitTexts(t, 7.5, 69.5, 77.8, 87.5) },
  { index: 3, slug: "botanical-photo", label: "Polaroid Scrapbook Collage", layout: "portrait", width: 900, height: 1200, photoWindow: { x: 16, y: 17, width: 68, height: 48, radius: 2, shape: "rounded-rect" }, variant: "polaroid", artIdx: 2, texts: (t) => [
    { key: "title", default: t.headline, x: 50, y: 6.2, font: "Playfair Display", size: 46, color: "#FFFDF8", align: "center" },
    { key: "name", default: "Recipient Name", x: 50, y: 70.5, font: "Playfair Display", size: 38, color: t.inkDark, align: "center" },
    { key: "message", default: t.message, x: 50, y: 78.8, font: "Inter", size: 22, color: t.inkMuted, align: "center" },
    { key: "date", default: "", x: 50, y: 88.5, font: "Inter", size: 17, color: t.inkMuted, align: "center" },
  ] },
  { index: 4, slug: "classic-photo-border", label: "Retro Scallop Editorial", layout: "portrait", width: 900, height: 1200, photoWindow: { x: 17, y: 19, width: 66, height: 46, radius: 5, shape: "rounded-rect" }, variant: "retro-scallop", artIdx: 0, texts: (t) => [
    { key: "title", default: t.headline, x: 50, y: 6.8, font: "Playfair Display", size: 48, color: "#FFFDF8", align: "center" },
    { key: "name", default: "Recipient Name", x: 50, y: 71.5, font: "Playfair Display", size: 40, color: t.retroBand, align: "center" },
    { key: "message", default: t.message, x: 50, y: 79.8, font: "Inter", size: 23, color: t.inkDark, align: "center" },
    { key: "date", default: "", x: 50, y: 89.8, font: "Inter", size: 18, color: t.inkMuted, align: "center" },
  ] },
  { index: 5, slug: "celebration-portrait", label: "Museum Fine-Art Print", layout: "portrait", width: 900, height: 1200, photoWindow: null, variant: "museum-print", artIdx: 3, texts: (t) => lightPortraitTexts(t, 62.5, 72.5, 80.8, 90.2) },
  { index: 6, slug: "square-editorial", label: "Square Gallery Postcard", layout: "square", width: 1080, height: 1080, photoWindow: { x: 14, y: 16, width: 72, height: 50, radius: 4, shape: "rounded-rect" }, variant: "square-mat", artIdx: 2, texts: (t) => lightPortraitTexts(t, 5.5, 71.5, 80, 89.5) },
  { index: 7, slug: "landscape-widescreen", label: "Widescreen Horizontal Split", layout: "landscape", width: 1280, height: 720, photoWindow: { x: 4.5, y: 9, width: 44, height: 82, radius: 3, shape: "rounded-rect" }, variant: "landscape-split", artIdx: 0, texts: (t) => [
    { key: "title", default: t.headline, x: 74, y: 20, font: "Playfair Display", size: 36, color: t.inkDark, align: "center" },
    { key: "name", default: "Recipient Name", x: 74, y: 38, font: "Playfair Display", size: 28, color: t.retroBand, align: "center" },
    { key: "message", default: t.message, x: 74, y: 54, font: "Inter", size: 17, color: t.inkMuted, align: "center" },
    { key: "date", default: "", x: 74, y: 78, font: "Inter", size: 14, color: t.inkMuted, align: "center" },
  ] },

  // --- 13 Brand-New High-Demand Designs (08–20) ---
  { index: 8, slug: "art-deco-sunburst", label: "Art Deco Gold Arch", layout: "portrait", width: 900, height: 1200, photoWindow: { x: 18, y: 17, width: 64, height: 49, shape: "arch" }, variant: "art-deco", artIdx: 0, texts: (t) => darkPortraitTexts(t, 6, 72.5, 80.5, 90.5) },
  { index: 9, slug: "pressed-vellum-oval", label: "Pressed-Flower Oval", layout: "portrait", width: 900, height: 1200, photoWindow: { x: 20, y: 17, width: 60, height: 48, shape: "oval" }, variant: "vellum-oval", artIdx: 4, texts: (t) => lightPortraitTexts(t, 6.2, 70.5, 79, 89) },
  { index: 10, slug: "editorial-magazine", label: "Modern Magazine Cover", layout: "portrait", width: 900, height: 1200, photoWindow: { x: 7, y: 14, width: 86, height: 54, radius: 2, shape: "rounded-rect" }, variant: "magazine-cover", artIdx: 1, texts: (t) => [
    { key: "title", default: t.headline, x: 50, y: 4.5, font: "Playfair Display", size: 52, color: t.inkDark, align: "center" },
    { key: "name", default: "Recipient Name", x: 50, y: 72.5, font: "Playfair Display", size: 42, color: t.retroBand, align: "center" },
    { key: "message", default: t.message, x: 50, y: 81, font: "Inter", size: 22, color: t.inkMuted, align: "center" },
    { key: "date", default: "", x: 50, y: 90.5, font: "Inter", size: 17, color: t.inkMuted, align: "center" },
  ] },
  { index: 11, slug: "silk-brocade-oval", label: "Silk Brocade Oval Frame", layout: "portrait", width: 900, height: 1200, photoWindow: { x: 20, y: 16, width: 60, height: 49, shape: "oval" }, variant: "brocade-oval", artIdx: 3, texts: (t) => darkPortraitTexts(t, 5.5, 72, 80, 90) },
  { index: 12, slug: "watercolor-arch-light", label: "Soft Watercolor Arch", layout: "portrait", width: 900, height: 1200, photoWindow: { x: 18, y: 16, width: 64, height: 50, shape: "arch" }, variant: "watercolor-arch", artIdx: 4, texts: (t) => lightPortraitTexts(t, 6.5, 71.5, 79.8, 89.2) },
  { index: 13, slug: "heritage-textile-frame", label: "Arts & Crafts Photo Frame", layout: "portrait", width: 900, height: 1200, photoWindow: { x: 15, y: 17, width: 70, height: 48, radius: 3, shape: "rounded-rect" }, variant: "heritage-textile", artIdx: 0, texts: (t) => darkPortraitTexts(t, 5.8, 72, 80.2, 90) },
  { index: 14, slug: "minimalist-big-type", label: "Illustrated Occasion Keepsake", layout: "portrait", width: 900, height: 1200, photoWindow: null, variant: "minimal-type", artIdx: 1, texts: (t) => [
    { key: "title", default: t.headline, x: 50, y: 56, font: "Playfair Display", size: 54, color: t.retroBand, align: "center" },
    { key: "name", default: "Recipient Name", x: 50, y: 68, font: "Playfair Display", size: 42, color: t.inkDark, align: "center" },
    { key: "message", default: t.message, x: 50, y: 78, font: "Inter", size: 23, color: t.inkMuted, align: "center" },
    { key: "date", default: "", x: 50, y: 89, font: "Inter", size: 18, color: t.retroAccent, align: "center" },
  ] },
  { index: 15, slug: "full-bleed-botanical", label: "Botanical Letterpress Card", layout: "portrait", width: 900, height: 1200, photoWindow: null, variant: "botanical-letterpress", artIdx: 2, texts: (t) => [
    { key: "title", default: t.headline, x: 50, y: 28, font: "Playfair Display", size: 54, color: t.inkDark, align: "center" },
    { key: "name", default: "Recipient Name", x: 50, y: 43, font: "Playfair Display", size: 40, color: t.retroBand, align: "center" },
    { key: "message", default: t.message, x: 50, y: 55, font: "Inter", size: 23, color: t.inkMuted, align: "center" },
    { key: "date", default: "", x: 50, y: 71, font: "Inter", size: 18, color: t.inkMuted, align: "center" },
  ] },
  { index: 16, slug: "midnight-keepsake", label: "Midnight Illustrated Gold Card", layout: "portrait", width: 900, height: 1200, photoWindow: null, variant: "midnight-foil", artIdx: 0, texts: (t) => [
    { key: "title", default: t.headline, x: 50, y: 56, font: "Playfair Display", size: 52, color: "#FFF8EC", align: "center" },
    { key: "name", default: "Recipient Name", x: 50, y: 68, font: "Playfair Display", size: 42, color: "#F4D484", align: "center" },
    { key: "message", default: t.message, x: 50, y: 78, font: "Inter", size: 23, color: "#EAE5D9", align: "center" },
    { key: "date", default: "", x: 50, y: 89, font: "Inter", size: 18, color: "#E6CFA0", align: "center" },
  ] },
  { index: 17, slug: "square-retro-pop", label: "Square Retro Scallop Photo", layout: "square", width: 1080, height: 1080, photoWindow: { x: 16, y: 18, width: 68, height: 48, radius: 5, shape: "rounded-rect" }, variant: "square-retro", artIdx: 0, texts: (t) => [
    { key: "title", default: t.headline, x: 50, y: 6.2, font: "Playfair Display", size: 46, color: "#FFFDF8", align: "center" },
    { key: "name", default: "Recipient Name", x: 50, y: 71.5, font: "Playfair Display", size: 38, color: t.retroBand, align: "center" },
    { key: "message", default: t.message, x: 50, y: 80, font: "Inter", size: 22, color: t.inkDark, align: "center" },
    { key: "date", default: "", x: 50, y: 89.5, font: "Inter", size: 17, color: t.inkMuted, align: "center" },
  ] },
  { index: 18, slug: "square-museum-print", label: "Square Museum Fine-Art", layout: "square", width: 1080, height: 1080, photoWindow: null, variant: "square-print", artIdx: 4, texts: (t) => lightPortraitTexts(t, 61, 71.5, 80.5, 90) },
  { index: 19, slug: "landscape-colorblock", label: "Widescreen Editorial Color-Block", layout: "landscape", width: 1280, height: 720, photoWindow: { x: 5, y: 10, width: 43, height: 80, shape: "arch" }, variant: "landscape-colorblock", artIdx: 1, texts: (t) => [
    { key: "title", default: t.headline, x: 74, y: 19, font: "Playfair Display", size: 36, color: "#FFFDF8", align: "center" },
    { key: "name", default: "Recipient Name", x: 74, y: 38, font: "Playfair Display", size: 28, color: "#F4D484", align: "center" },
    { key: "message", default: t.message, x: 74, y: 54, font: "Inter", size: 17, color: "#EAECE8", align: "center" },
    { key: "date", default: "", x: 74, y: 78, font: "Inter", size: 14, color: "#E6CFA0", align: "center" },
  ] },
  { index: 20, slug: "landscape-museum-postcard", label: "Widescreen Fine-Art Postcard", layout: "landscape", width: 1280, height: 720, photoWindow: null, variant: "landscape-print", artIdx: 3, texts: (t) => [
    { key: "title", default: t.headline, x: 74, y: 20, font: "Playfair Display", size: 36, color: t.inkDark, align: "center" },
    { key: "name", default: "Recipient Name", x: 74, y: 38, font: "Playfair Display", size: 28, color: t.retroBand, align: "center" },
    { key: "message", default: t.message, x: 74, y: 54, font: "Inter", size: 17, color: t.inkMuted, align: "center" },
    { key: "date", default: "", x: 74, y: 78, font: "Inter", size: 14, color: t.inkMuted, align: "center" },
  ] },
];

async function renderCardComposite(style, theme, categorySlug) {
  const W = style.width;
  const H = style.height;
  const artKey = theme.arts[style.artIdx % theme.arts.length];
  const win = style.photoWindow;
  const frameArt = renderOccasionArt(categorySlug, "frame", W, H, theme);
  const heroArt = renderOccasionArt(categorySlug, "hero", W, H, theme);

  const goldDefs = `
    <linearGradient id="goldLeaf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F7E2A6"/>
      <stop offset="50%" stop-color="#D4A64A"/>
      <stop offset="100%" stop-color="#9A7127"/>
    </linearGradient>
  `;

  switch (style.variant) {
    case "arch-dark": {
      const bgArt = await getArtBuffer(artKey, W, H);
      const x = (win.x / 100) * W, y = (win.y / 100) * H, w = (win.width / 100) * W, h = (win.height / 100) * H, r = w / 2;
      const arch = `M ${x} ${y + h} L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} L ${x + w} ${y + h} Z`;
      const outer = `M ${x - 14} ${y + h + 14} L ${x - 14} ${y + r} A ${r + 14} ${r + 14} 0 0 1 ${x + w + 14} ${y + r} L ${x + w + 14} ${y + h + 14} Z`;
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${goldDefs}
        <linearGradient id="ts" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0C1311" stop-opacity="0.74"/><stop offset="100%" stop-color="#0C1311" stop-opacity="0"/></linearGradient>
        <linearGradient id="bs" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0C1311" stop-opacity="0"/><stop offset="28%" stop-color="#0C1311" stop-opacity="0.82"/><stop offset="100%" stop-color="#0C1311" stop-opacity="0.92"/></linearGradient>
      </defs><rect width="${W}" height="240" fill="url(#ts)"/><rect y="720" width="${W}" height="480" fill="url(#bs)"/>
      <rect x="28" y="28" width="${W - 56}" height="${H - 56}" rx="12" fill="none" stroke="url(#goldLeaf)" stroke-width="2.4" opacity="0.85"/>
      <path d="${arch}" fill="#EFECE4"/><path d="${outer}" fill="none" stroke="url(#goldLeaf)" stroke-width="2" opacity="0.72"/>
      <path d="${arch}" fill="none" stroke="url(#goldLeaf)" stroke-width="7"/>
      <line x1="${W / 2 - 90}" y1="${y + h + 34}" x2="${W / 2 + 90}" y2="${y + h + 34}" stroke="url(#goldLeaf)" stroke-width="1.6"/></svg>`);
      return sharp(bgArt).modulate({ saturation: 1.06, brightness: 0.88 }).composite([{ input: svg }]).png().toBuffer();
    }

    case "medallion-art": {
      const bgArt = await getArtBuffer(artKey, W, H);
      const x = (win.x / 100) * W, y = (win.y / 100) * H, w = (win.width / 100) * W, h = (win.height / 100) * H;
      const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) / 2;
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${goldDefs}</defs>
        <rect x="28" y="28" width="${W - 56}" height="${H - 56}" rx="14" fill="none" stroke="url(#goldLeaf)" stroke-width="2.4"/>
        <rect x="96" y="64" width="${W - 192}" height="106" rx="53" fill="#FFFDF8" fill-opacity="0.9" stroke="url(#goldLeaf)" stroke-width="1.6"/>
        <rect x="64" y="796" width="${W - 128}" height="328" rx="22" fill="#FFFDF8" fill-opacity="0.92" stroke="url(#goldLeaf)" stroke-width="1.8"/>
        <circle cx="${cx}" cy="${cy}" r="${r + 22}" fill="#FFFDF8" fill-opacity="0.62"/>
        <circle cx="${cx}" cy="${cy}" r="${r + 16}" fill="none" stroke="url(#goldLeaf)" stroke-width="1.6" stroke-dasharray="4 7"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="#EFECE4"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="url(#goldLeaf)" stroke-width="7.5"/>
        <circle cx="${W / 2}" cy="818" r="4" fill="${theme.retroAccent}"/></svg>`);
      return sharp(bgArt).composite([{ input: svg }]).png().toBuffer();
    }

    case "polaroid": {
      const bgArt = await getArtBuffer(artKey, W, H);
      const x = (win.x / 100) * W, y = (win.y / 100) * H, w = (win.width / 100) * W, h = (win.height / 100) * H;
      const rx = Math.min(w, h) * ((win.radius ?? 2) / 100);
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
        <linearGradient id="tw" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#141E1B" stop-opacity="0.64"/><stop offset="100%" stop-color="#141E1B" stop-opacity="0"/></linearGradient>
      </defs><rect width="${W}" height="210" fill="url(#tw)"/>
      <rect x="108" y="172" width="704" height="946" rx="14" fill="#101815" fill-opacity="0.24"/>
      <rect x="96" y="160" width="708" height="948" rx="12" fill="#FFFDF9" stroke="#E8E3D8" stroke-width="2"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#EAE6DC" stroke="#DCD6C8" stroke-width="2"/>
      <g transform="translate(132,146) rotate(-24)"><rect x="-78" y="-22" width="156" height="44" rx="3" fill="${theme.tapeColor}" fill-opacity="0.84"/></g>
      <g transform="translate(768,146) rotate(24)"><rect x="-78" y="-22" width="156" height="44" rx="3" fill="${theme.tapeColor}" fill-opacity="0.84"/></g>
      <line x1="${W / 2 - 58}" y1="${y + h + 32}" x2="${W / 2 + 58}" y2="${y + h + 32}" stroke="${theme.retroAccent}" stroke-width="2.4" stroke-linecap="round"/></svg>`);
      return sharp(bgArt).modulate({ saturation: 1.05, brightness: 0.94 }).composite([{ input: svg }]).png().toBuffer();
    }

    case "retro-scallop": {
      const x = (win.x / 100) * W, y = (win.y / 100) * H, w = (win.width / 100) * W, h = (win.height / 100) * H;
      const rx = Math.min(w, h) * ((win.radius ?? 5) / 100);
      const scallops = scallopPath(46, 46, W - 92, H - 92, 52, 22);
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
        <rect width="${W}" height="${H}" fill="${theme.retroBand}"/><path d="${scallops}" fill="${theme.retroBg}"/>
        ${frameArt}
        <rect x="92" y="58" width="${W - 184}" height="126" rx="63" fill="${theme.retroBand}"/>
        <circle cx="118" cy="121" r="14" fill="${theme.retroAccent}"/><circle cx="${W - 118}" cy="121" r="14" fill="${theme.retroAccent}"/>
        <rect x="${x + 14}" y="${y + 14}" width="${w}" height="${h}" rx="${rx}" fill="${theme.retroAccent}"/>
        <rect x="${x - 10}" y="${y - 10}" width="${w + 20}" height="${h + 20}" rx="${rx + 8}" fill="#FFFFFF" stroke="${theme.retroBand}" stroke-width="3.5"/>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#EAE6DC"/>
        <circle cx="${W / 2}" cy="${y + h + 42}" r="7" fill="${theme.retroBand}"/></svg>`);
      return sharp(svg).png().toBuffer();
    }

    case "museum-print": {
      const printW = 700, printH = 610, printX = 100, printY = 86;
      const fineArt = await getArtBuffer(artKey, printW, printH);
      const base = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
        <radialGradient id="cp" cx="50%" cy="40%" r="75%"><stop offset="0%" stop-color="#FFFDF9"/><stop offset="100%" stop-color="#F2ECE0"/></radialGradient>
      </defs><rect width="${W}" height="${H}" fill="url(#cp)"/>
      <rect x="34" y="34" width="${W - 68}" height="${H - 68}" rx="10" fill="none" stroke="${theme.retroBand}" stroke-opacity="0.24" stroke-width="1.6"/>
      <rect x="${printX - 6}" y="${printY - 6}" width="${printW + 12}" height="${printH + 12}" rx="4" fill="#1A1E1C" fill-opacity="0.12"/>
      <rect x="${printX - 2}" y="${printY - 2}" width="${printW + 4}" height="${printH + 4}" rx="2" fill="#FFFFFF"/>
      <line x1="${W / 2 - 110}" y1="726" x2="${W / 2 + 110}" y2="726" stroke="#C89A3D" stroke-width="2"/></svg>`);
      const frame = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect x="${printX}" y="${printY}" width="${printW}" height="${printH}" fill="none" stroke="#C8A252" stroke-width="3"/></svg>`);
      return sharp(base).composite([{ input: fineArt, left: printX, top: printY }, { input: frame }]).png().toBuffer();
    }

    case "square-mat": {
      const bgArt = await getArtBuffer(artKey, W, H);
      const x = (win.x / 100) * W, y = (win.y / 100) * H, w = (win.width / 100) * W, h = (win.height / 100) * H;
      const rx = Math.min(w, h) * ((win.radius ?? 4) / 100);
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${goldDefs}</defs>
        <rect x="44" y="44" width="${W - 88}" height="${H - 88}" rx="22" fill="#FFFDF9" fill-opacity="0.94" stroke="url(#goldLeaf)" stroke-width="2.6"/>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#EAE6DC" stroke="url(#goldLeaf)" stroke-width="5"/>
        <line x1="${W / 2 - 80}" y1="${y + h + 30}" x2="${W / 2 + 80}" y2="${y + h + 30}" stroke="${theme.retroAccent}" stroke-width="2.2" stroke-linecap="round"/></svg>`);
      return sharp(bgArt).composite([{ input: svg }]).png().toBuffer();
    }

    case "landscape-split": {
      const bgArt = await getArtBuffer(artKey, W, H);
      const x = (win.x / 100) * W, y = (win.y / 100) * H, w = (win.width / 100) * W, h = (win.height / 100) * H;
      const rx = Math.min(w, h) * ((win.radius ?? 3) / 100);
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${goldDefs}</defs>
        <rect x="646" y="34" width="600" height="${H - 68}" rx="18" fill="#FFFDF8" fill-opacity="0.96" stroke="url(#goldLeaf)" stroke-width="2.4"/>
        <rect x="664" y="52" width="564" height="${H - 104}" rx="12" fill="none" stroke="${theme.retroBand}" stroke-opacity="0.18" stroke-width="1.2"/>
        <line x1="876" y1="364" x2="1016" y2="364" stroke="url(#goldLeaf)" stroke-width="2"/><circle cx="946" cy="364" r="4" fill="${theme.retroAccent}"/>
        <rect x="${x - 8}" y="${y - 8}" width="${w + 16}" height="${h + 16}" rx="${rx + 4}" fill="#FFFDF8" fill-opacity="0.88"/>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#EAE6DC" stroke="url(#goldLeaf)" stroke-width="5"/></svg>`);
      return sharp(bgArt).modulate({ saturation: 1.05, brightness: 0.92 }).composite([{ input: svg }]).png().toBuffer();
    }

    case "art-deco": {
      const x = (win.x / 100) * W, y = (win.y / 100) * H, w = (win.width / 100) * W, h = (win.height / 100) * H, r = w / 2;
      const arch = `M ${x} ${y + h} L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} L ${x + w} ${y + h} Z`;
      const rays = Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2;
        return `<line x1="${W / 2}" y1="${y + r}" x2="${W / 2 + Math.cos(a) * 680}" y2="${y + r + Math.sin(a) * 680}" stroke="#E6C36B" stroke-width="1.4" opacity="0.14"/>`;
      }).join("");
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${goldDefs}</defs>
        <rect width="${W}" height="${H}" fill="${theme.retroBand}"/>${rays}
        ${frameArt}
        <path d="M 30 70 L 70 30 L ${W - 70} 30 L ${W - 30} 70 L ${W - 30} ${H - 70} L ${W - 70} ${H - 30} L 70 ${H - 30} L 30 ${H - 70} Z" fill="none" stroke="url(#goldLeaf)" stroke-width="3"/>
        <path d="M 46 82 L 82 46 L ${W - 82} 46 L ${W - 46} 82 L ${W - 46} ${H - 82} L ${W - 82} ${H - 46} L 82 ${H - 46} L 46 ${H - 82} Z" fill="none" stroke="url(#goldLeaf)" stroke-width="1.2" opacity="0.55"/>
        <path d="${arch}" fill="#EFECE4"/><path d="${arch}" fill="none" stroke="url(#goldLeaf)" stroke-width="7"/>
        <polygon points="${W / 2},${y + h + 28} ${W / 2 + 12},${y + h + 40} ${W / 2},${y + h + 52} ${W / 2 - 12},${y + h + 40}" fill="none" stroke="url(#goldLeaf)" stroke-width="2"/></svg>`);
      return sharp(svg).png().toBuffer();
    }

    case "vellum-oval": {
      const bgArt = await getArtBuffer(artKey, W, H);
      const x = (win.x / 100) * W, y = (win.y / 100) * H, w = (win.width / 100) * W, h = (win.height / 100) * H;
      const cx = x + w / 2, cy = y + h / 2;
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${goldDefs}</defs>
        <rect width="${W}" height="${H}" fill="#FCF9F2" fill-opacity="0.72"/>
        <rect x="34" y="34" width="${W - 68}" height="${H - 68}" rx="18" fill="none" stroke="${theme.retroBand}" stroke-opacity="0.3" stroke-width="2"/>
        <ellipse cx="${cx}" cy="${cy}" rx="${w / 2 + 18}" ry="${h / 2 + 18}" fill="none" stroke="url(#goldLeaf)" stroke-width="1.8" stroke-dasharray="5 7"/>
        <ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" fill="#EFECE4" stroke="url(#goldLeaf)" stroke-width="7"/>
        <rect x="84" y="810" width="${W - 168}" height="314" rx="20" fill="#FFFDF8" fill-opacity="0.92" stroke="url(#goldLeaf)" stroke-width="1.5"/></svg>`);
      return sharp(bgArt).composite([{ input: svg }]).png().toBuffer();
    }

    case "magazine-cover": {
      const x = (win.x / 100) * W, y = (win.y / 100) * H, w = (win.width / 100) * W, h = (win.height / 100) * H;
      const rx = Math.min(w, h) * ((win.radius ?? 2) / 100);
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
        <rect width="${W}" height="${H}" fill="#FFFDF9"/>
        <rect x="26" y="26" width="${W - 52}" height="${H - 52}" fill="none" stroke="${theme.inkDark}" stroke-width="2.5"/>
        <line x1="26" y1="146" x2="${W - 26}" y2="146" stroke="${theme.inkDark}" stroke-width="1.5"/>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#EAE6DC" stroke="${theme.inkDark}" stroke-width="2"/>
        <rect x="64" y="844" width="${W - 128}" height="3" fill="${theme.retroAccent}"/></svg>`);
      return sharp(svg).png().toBuffer();
    }

    case "brocade-oval": {
      const bgArt = await getArtBuffer(artKey, W, H);
      const x = (win.x / 100) * W, y = (win.y / 100) * H, w = (win.width / 100) * W, h = (win.height / 100) * H;
      const cx = x + w / 2, cy = y + h / 2;
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${goldDefs}
        <linearGradient id="ts" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#140C10" stop-opacity="0.78"/><stop offset="100%" stop-color="#140C10" stop-opacity="0"/></linearGradient>
        <linearGradient id="bs" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#140C10" stop-opacity="0"/><stop offset="25%" stop-color="#140C10" stop-opacity="0.86"/><stop offset="100%" stop-color="#140C10" stop-opacity="0.95"/></linearGradient>
      </defs><rect width="${W}" height="220" fill="url(#ts)"/><rect y="740" width="${W}" height="460" fill="url(#bs)"/>
      <rect x="28" y="28" width="${W - 56}" height="${H - 56}" rx="14" fill="none" stroke="url(#goldLeaf)" stroke-width="2.5"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${w / 2 + 16}" ry="${h / 2 + 16}" fill="none" stroke="url(#goldLeaf)" stroke-width="2" opacity="0.7"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" fill="#EFECE4" stroke="url(#goldLeaf)" stroke-width="7.5"/></svg>`);
      return sharp(bgArt).modulate({ brightness: 0.86, saturation: 1.08 }).composite([{ input: svg }]).png().toBuffer();
    }

    case "watercolor-arch": {
      const bgArt = await getArtBuffer(artKey, W, H);
      const x = (win.x / 100) * W, y = (win.y / 100) * H, w = (win.width / 100) * W, h = (win.height / 100) * H, r = w / 2;
      const arch = `M ${x} ${y + h} L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} L ${x + w} ${y + h} Z`;
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${goldDefs}</defs>
        <rect x="44" y="44" width="${W - 88}" height="${H - 88}" rx="28" fill="#FFFDF9" fill-opacity="0.84" stroke="url(#goldLeaf)" stroke-width="2"/>
        <path d="${arch}" fill="#EFECE4" stroke="url(#goldLeaf)" stroke-width="6"/>
        <line x1="${W / 2 - 70}" y1="${y + h + 32}" x2="${W / 2 + 70}" y2="${y + h + 32}" stroke="${theme.retroAccent}" stroke-width="2"/></svg>`);
      return sharp(bgArt).blur(2).composite([{ input: svg }]).png().toBuffer();
    }

    case "heritage-textile": {
      const bgArt = await getArtBuffer(artKey, W, H);
      const x = (win.x / 100) * W, y = (win.y / 100) * H, w = (win.width / 100) * W, h = (win.height / 100) * H;
      const rx = Math.min(w, h) * ((win.radius ?? 3) / 100);
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${goldDefs}</defs>
        <rect x="0" y="0" width="${W}" height="170" fill="${theme.retroBand}" fill-opacity="0.88"/>
        <rect x="0" y="810" width="${W}" height="390" fill="${theme.retroBand}" fill-opacity="0.92"/>
        <rect x="26" y="26" width="${W - 52}" height="${H - 52}" rx="10" fill="none" stroke="url(#goldLeaf)" stroke-width="2.4"/>
        <rect x="${x - 12}" y="${y - 12}" width="${w + 24}" height="${h + 24}" rx="${rx + 6}" fill="#FFFDF8"/>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#EAE6DC" stroke="url(#goldLeaf)" stroke-width="5"/></svg>`);
      return sharp(bgArt).composite([{ input: svg }]).png().toBuffer();
    }

    case "minimal-type": {
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
        <rect width="${W}" height="${H}" fill="${theme.retroBg}"/>
        <rect x="40" y="40" width="${W - 80}" height="${H - 80}" rx="20" fill="#FFFDF9" stroke="${theme.retroBand}" stroke-opacity="0.18" stroke-width="2.2"/>
        <rect x="64" y="64" width="${W - 128}" height="540" rx="16" fill="${theme.retroBg}" fill-opacity="0.72"/>
        ${heroArt}
        <line x1="${W / 2 - 120}" y1="628" x2="${W / 2 + 120}" y2="628" stroke="${theme.retroAccent}" stroke-width="2.5"/>
        <rect x="110" y="1116" width="${W - 220}" height="8" rx="4" fill="${theme.retroBand}"/></svg>`);
      return sharp(svg).png().toBuffer();
    }

    case "botanical-letterpress": {
      const bgArt = await getArtBuffer(artKey, W, H);
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${goldDefs}</defs>
        <rect x="78" y="180" width="${W - 156}" height="840" rx="22" fill="#FFFDF9" fill-opacity="0.94" stroke="url(#goldLeaf)" stroke-width="3"/>
        <rect x="96" y="198" width="${W - 192}" height="804" rx="16" fill="none" stroke="${theme.retroBand}" stroke-opacity="0.22" stroke-width="1.4"/>
        <line x1="${W / 2 - 90}" y1="620" x2="${W / 2 + 90}" y2="620" stroke="url(#goldLeaf)" stroke-width="2"/></svg>`);
      return sharp(bgArt).composite([{ input: svg }]).png().toBuffer();
    }

    case "midnight-foil": {
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${goldDefs}
        <radialGradient id="mg" cx="50%" cy="28%" r="72%"><stop offset="0%" stop-color="${theme.retroBand}"/><stop offset="100%" stop-color="#0B1315"/></radialGradient>
      </defs>
        <rect width="${W}" height="${H}" fill="url(#mg)"/>
        <rect x="38" y="38" width="${W - 76}" height="${H - 76}" rx="18" fill="none" stroke="url(#goldLeaf)" stroke-width="3"/>
        <rect x="54" y="54" width="${W - 108}" height="${H - 108}" rx="12" fill="none" stroke="url(#goldLeaf)" stroke-width="1.2" opacity="0.55"/>
        ${heroArt}
        <line x1="${W / 2 - 110}" y1="622" x2="${W / 2 + 110}" y2="622" stroke="url(#goldLeaf)" stroke-width="2"/></svg>`);
      return sharp(svg).png().toBuffer();
    }

    case "square-retro": {
      const x = (win.x / 100) * W, y = (win.y / 100) * H, w = (win.width / 100) * W, h = (win.height / 100) * H;
      const rx = Math.min(w, h) * ((win.radius ?? 5) / 100);
      const scallops = scallopPath(44, 44, W - 88, H - 88, 52, 22);
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
        <rect width="${W}" height="${H}" fill="${theme.retroBand}"/><path d="${scallops}" fill="${theme.retroBg}"/>
        ${frameArt}
        <rect x="110" y="54" width="${W - 220}" height="106" rx="53" fill="${theme.retroBand}"/>
        <rect x="${x + 12}" y="${y + 12}" width="${w}" height="${h}" rx="${rx}" fill="${theme.retroAccent}"/>
        <rect x="${x - 8}" y="${y - 8}" width="${w + 16}" height="${h + 16}" rx="${rx + 6}" fill="#FFFFFF" stroke="${theme.retroBand}" stroke-width="3"/>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#EAE6DC"/></svg>`);
      return sharp(svg).png().toBuffer();
    }

    case "square-print": {
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${goldDefs}
        <radialGradient id="sp" cx="50%" cy="32%" r="75%"><stop offset="0%" stop-color="#FFFDF8"/><stop offset="100%" stop-color="${theme.retroBg}"/></radialGradient>
      </defs>
        <rect width="${W}" height="${H}" fill="url(#sp)"/>
        <rect x="34" y="34" width="${W - 68}" height="${H - 68}" rx="18" fill="none" stroke="url(#goldLeaf)" stroke-width="2.6"/>
        <rect x="52" y="52" width="${W - 104}" height="568" rx="14" fill="${theme.retroBand}" fill-opacity="0.07"/>
        ${heroArt}
        <line x1="${W / 2 - 110}" y1="628" x2="${W / 2 + 110}" y2="628" stroke="url(#goldLeaf)" stroke-width="2"/></svg>`);
      return sharp(svg).png().toBuffer();
    }

    case "landscape-colorblock": {
      const x = (win.x / 100) * W, y = (win.y / 100) * H, w = (win.width / 100) * W, h = (win.height / 100) * H, r = w / 2;
      const arch = `M ${x} ${y + h} L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} L ${x + w} ${y + h} Z`;
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${goldDefs}</defs>
        <rect width="640" height="${H}" fill="${theme.retroBg}"/>
        <rect x="640" width="640" height="${H}" fill="${theme.retroBand}"/>
        ${frameArt}
        <rect x="26" y="26" width="${W - 52}" height="${H - 52}" rx="16" fill="none" stroke="url(#goldLeaf)" stroke-width="2.4"/>
        <path d="${arch}" fill="#EAE6DC" stroke="${theme.retroBand}" stroke-width="6"/>
        <line x1="876" y1="364" x2="1016" y2="364" stroke="${theme.retroAccent}" stroke-width="2.4"/></svg>`);
      return sharp(svg).png().toBuffer();
    }

    default: {
      // landscape-print (Style 20: Widescreen Illustrated Occasion Postcard)
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${goldDefs}
        <radialGradient id="lp" cx="28%" cy="48%" r="72%"><stop offset="0%" stop-color="#FFFDF8"/><stop offset="100%" stop-color="${theme.retroBg}"/></radialGradient>
      </defs>
        <rect width="${W}" height="${H}" fill="url(#lp)"/>
        <rect x="28" y="28" width="${W - 56}" height="${H - 56}" rx="16" fill="none" stroke="url(#goldLeaf)" stroke-width="2.5"/>
        <rect x="52" y="56" width="560" height="${H - 112}" rx="14" fill="${theme.retroBand}" fill-opacity="0.08" stroke="url(#goldLeaf)" stroke-width="2"/>
        ${heroArt}
        <line x1="876" y1="364" x2="1016" y2="364" stroke="url(#goldLeaf)" stroke-width="2"/></svg>`);
      return sharp(svg).png().toBuffer();
    }
  }
}

async function generateTemplate(style, theme, categorySlug, occasionEvent) {
  const occasionSlug = categorySlug.replace(/-cards$/, "");
  const templateId = `${occasionSlug}-${style.slug}-${String(style.index).padStart(2, "0")}`;
  const cardW = style.width;
  const cardH = style.height;

  const publicDir = path.join(ROOT, "public", "templates", categorySlug);
  await mkdir(publicDir, { recursive: true });
  const webpPath = path.join(publicDir, `${templateId}.webp`);
  const overlayWebpPath = path.join(publicDir, `${templateId}-overlay.webp`);
  const legacyOverlayPng = path.join(publicDir, `${templateId}-overlay.png`);

  const compositePng = await renderCardComposite(style, theme, categorySlug);

  // 1. Lightweight WebP card preview
  await sharp(compositePng).webp({ quality: 82, effort: 4 }).toFile(webpPath);

  // 2. Ultra-lightweight transparent WebP overlay (6x smaller than PNG!) for photo cards
  if (style.photoWindow) {
    const clipMarkup = buildWindowClipSvg(style.photoWindow, cardW, cardH);
    const maskSvg = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${cardW}" height="${cardH}" viewBox="0 0 ${cardW} ${cardH}"><rect width="${cardW}" height="${cardH}" fill="white"/><g fill="black">${clipMarkup}</g></svg>`,
    );

    const [alphaBuf, { data: srcBuf, info }] = await Promise.all([
      sharp(maskSvg).resize(cardW, cardH, { fit: "fill" }).extractChannel(0).raw().toBuffer(),
      sharp(compositePng).removeAlpha().raw().toBuffer({ resolveWithObject: true }),
    ]);

    const overlay = Buffer.alloc(cardW * cardH * 4);
    for (let i = 0; i < cardW * cardH; i += 1) {
      const s = i * info.channels;
      const o = i * 4;
      overlay[o] = srcBuf[s];
      overlay[o + 1] = srcBuf[s + 1];
      overlay[o + 2] = srcBuf[s + 2];
      overlay[o + 3] = alphaBuf[i];
    }

    await sharp(overlay, { raw: { width: cardW, height: cardH, channels: 4 } })
      .webp({ quality: 84, alphaQuality: 96, effort: 4 })
      .toFile(overlayWebpPath);
  }

  // Clean up heavy legacy PNG overlay to keep repo & Vercel deploys super light
  await rm(legacyOverlayPng, { force: true }).catch(() => {});

  return {
    id: templateId,
    occasion: occasionEvent,
    category: categorySlug,
    title: `${occasionEvent} ${style.label} Card`,
    layout: style.layout,
    isPremium: false,
    background: `/templates/${categorySlug}/${templateId}.webp`,
    width: cardW,
    height: cardH,
    texts: style.texts(theme),
    photo: { x: 50, y: 42, width: 64, height: 48, shape: "rounded" },
    photoWindow: style.photoWindow,
    alt: `${occasionEvent} ${style.label.toLowerCase()} greeting card template`,
  };
}

async function main() {
  const categories = JSON.parse(
    await readFile(path.join(ROOT, "data", "content", "categories.json"), "utf8"),
  );

  const catalog = [];
  for (const category of categories) {
    const theme = OCCASION_THEMES[category.slug];
    if (!theme) throw new Error(`Missing theme for ${category.slug}`);
    // Process 5 styles at a time per category to keep memory flat and fast
    for (let i = 0; i < STYLE_DEFS.length; i += 5) {
      const batch = STYLE_DEFS.slice(i, i + 5);
      const generated = await Promise.all(
        batch.map((style) => generateTemplate(style, theme, category.slug, category.event)),
      );
      catalog.push(...generated);
    }
    console.log(`Built 20 templates for ${category.slug} (total: ${catalog.length})`);
  }

  // Write single unified catalog JSON (eliminates 500 individual disk reads!)
  await writeFile(
    path.join(ROOT, "data", "templates-catalog.json"),
    `${JSON.stringify(catalog)}\n`,
    "utf8",
  );
  // Remove old per-template JSON directory to avoid stale duplicates
  await rm(path.join(ROOT, "data", "templates"), { recursive: true, force: true });
  console.log(`Done! Generated ${catalog.length} unique templates across ${categories.length} occasions with fast WebP overlays.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
