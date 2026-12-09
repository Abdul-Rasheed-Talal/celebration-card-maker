import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ART_DIR = path.join(ROOT, "scripts", "public-domain-art");

const ART_CROPS = {
  "islamic-gold": { file: "islamic-gold.jpg", l: 0.14, t: 0.08, w: 0.76, h: 0.8 },
  "ott-brocade": { file: "gold-brocade.jpg", l: 0.04, t: 0.04, w: 0.92, h: 0.92 },
  "silk-kaftan": { file: "gold-silk-floral.jpg", l: 0.14, t: 0.06, w: 0.7, h: 0.88 },
  "renoir-roses": { file: "roses-painting.jpg", l: 0.04, t: 0.04, w: 0.92, h: 0.92 },
  "redoute-rose": { file: "botanical-watercolor.jpg", l: 0.08, t: 0.05, w: 0.84, h: 0.84 },
  "redoute-bengal": { file: "botanical-2.jpg", l: 0.08, t: 0.05, w: 0.84, h: 0.8 },
  "peony-silk": { file: "peony-silk.jpg", l: 0.05, t: 0.3, w: 0.9, h: 0.62 },
  "monet-lilies": { file: "monet-garden.jpg", l: 0.03, t: 0.03, w: 0.94, h: 0.94 },
  "william-morris": { file: "william-morris.jpg", l: 0.08, t: 0.05, w: 0.84, h: 0.9 },
  "dutch-night": { file: "dutch-night-flowers.jpg", l: 0.04, t: 0.03, w: 0.92, h: 0.82 },
};

const artCache = new Map();
async function getArt(key, W, H) {
  const ck = `${key}:${W}x${H}`;
  if (artCache.has(ck)) return artCache.get(ck);
  const def = ART_CROPS[key] ?? ART_CROPS["islamic-gold"];
  const filePath = path.join(ART_DIR, def.file);
  const meta = await sharp(filePath).metadata();
  const buf = await sharp(filePath)
    .extract({
      left: Math.round((meta.width ?? 800) * def.l),
      top: Math.round((meta.height ?? 800) * def.t),
      width: Math.max(100, Math.round((meta.width ?? 800) * def.w)),
      height: Math.max(100, Math.round((meta.height ?? 800) * def.h)),
    })
    .resize(W, H, { fit: "cover", position: "center" })
    .toBuffer();
  artCache.set(ck, buf);
  return buf;
}

const GOLD_DEFS = `
  <linearGradient id="goldLeaf" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#FFF2BF"/>
    <stop offset="35%" stop-color="#E4B853"/>
    <stop offset="70%" stop-color="#C8932E"/>
    <stop offset="100%" stop-color="#F6DC8C"/>
  </linearGradient>
  <linearGradient id="roseGold" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#FCE4DC"/>
    <stop offset="50%" stop-color="#D79484"/>
    <stop offset="100%" stop-color="#B06C5E"/>
  </linearGradient>
`;

/**
 * Ornate Mughal cusped / multifoil palace arch path
 */
function mughalArchPath(x, y, w, h) {
  const cx = x + w / 2;
  const shoulderY = y + h * 0.24;
  return `
    M ${x} ${y + h}
    L ${x} ${shoulderY}
    C ${x} ${shoulderY - 36}, ${x + w * 0.1} ${y + h * 0.14}, ${x + w * 0.16} ${y + h * 0.14}
    C ${x + w * 0.18} ${y + h * 0.08}, ${x + w * 0.28} ${y + h * 0.06}, ${x + w * 0.34} ${y + h * 0.07}
    C ${x + w * 0.39} ${y + h * 0.02}, ${cx - 26} ${y + 18}, ${cx} ${y}
    C ${cx + 26} ${y + 18}, ${x + w * 0.61} ${y + h * 0.02}, ${x + w * 0.66} ${y + h * 0.07}
    C ${x + w * 0.72} ${y + h * 0.06}, ${x + w * 0.82} ${y + h * 0.08}, ${x + w * 0.84} ${y + h * 0.14}
    C ${x + w * 0.9} ${y + h * 0.14}, ${x + w} ${shoulderY - 36}, ${x + w} ${shoulderY}
    L ${x + w} ${y + h}
    Z
  `;
}

/**
 * Hand-crafted luxury Dholak drum with golden tension cords & glowing highlights
 */
function dholakDrum(cx, cy, scale = 1) {
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      <ellipse cx="0" cy="48" rx="92" ry="12" fill="#000000" opacity="0.22"/>
      <!-- Wooden barrel body -->
      <path d="M -78 -34 C -36 -54 36 -54 78 -34 L 78 34 C 36 54 -36 54 -78 34 Z" fill="#8A3B1E" stroke="url(#goldLeaf)" stroke-width="2.5"/>
      <path d="M -76 -16 C -36 -30 36 -30 76 -16 L 76 16 C 36 30 -36 30 -76 16 Z" fill="#B55429" opacity="0.72"/>
      <!-- Decorative golden criss-cross tension ropes -->
      <path d="M -68 -36 L -34 42 L 0 -44 L 34 42 L 68 -36" fill="none" stroke="#F6DC8C" stroke-width="3" stroke-linejoin="round"/>
      <path d="M -68 36 L -34 -42 L 0 44 L 34 -42 L 68 36" fill="none" stroke="#E4B853" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- Center decorative brass rings -->
      <circle cx="-34" cy="0" r="6" fill="#F6DC8C"/><circle cx="0" cy="0" r="7" fill="#FFF2BF"/><circle cx="34" cy="0" r="6" fill="#F6DC8C"/>
      <!-- Left & right leather drum heads -->
      <ellipse cx="-78" cy="0" rx="16" ry="36" fill="#F7E8CC" stroke="#D8A43E" stroke-width="4"/>
      <ellipse cx="-78" cy="0" rx="8" ry="20" fill="#2A1E1B" opacity="0.75"/>
      <ellipse cx="78" cy="0" rx="16" ry="36" fill="#F7E8CC" stroke="#D8A43E" stroke-width="4"/>
      <ellipse cx="78" cy="0" rx="9" ry="22" fill="#E6C99E"/>
    </g>
  `;
}

/**
 * Cascading Indian/Pakistani Marigold (Genda Phool) garland + glowing fairy lights
 */
function marigoldGarland(W, yTop = 26) {
  const swagPoints = [
    [0.08, 0.08], [0.15, 0.125], [0.22, 0.14], [0.29, 0.12], [0.36, 0.07],
    [0.43, 0.105], [0.5, 0.12], [0.57, 0.105], [0.64, 0.07],
    [0.71, 0.12], [0.78, 0.14], [0.85, 0.125], [0.92, 0.08],
  ];
  const blooms = swagPoints
    .map(([px, py], i) => {
      const x = Math.round(W * px);
      const y = Math.round(yTop + py * 580);
      const c1 = i % 3 === 0 ? "#F59E0B" : i % 3 === 1 ? "#FBBF24" : "#EA580C";
      const c2 = i % 2 === 0 ? "#FDE68A" : "#FED7AA";
      return `
        <g>
          <circle cx="${x}" cy="${y}" r="19" fill="${c1}"/>
          <circle cx="${x}" cy="${y}" r="13" fill="${c2}" opacity="0.55"/>
          <circle cx="${x}" cy="${y}" r="6" fill="#B45309"/>
        </g>
      `;
    })
    .join("");
  const tassels = [0.08, 0.36, 0.64, 0.92]
    .map((px) => {
      const x = Math.round(W * px);
      const y = Math.round(yTop + 46);
      return `
        <line x1="${x}" y1="${y}" x2="${x}" y2="${y + 88}" stroke="#F6DC8C" stroke-width="2.2"/>
        <circle cx="${x}" cy="${y + 42}" r="11" fill="#F59E0B"/>
        <circle cx="${x}" cy="${y + 66}" r="12" fill="#EA580C"/>
        <circle cx="${x}" cy="${y + 88}" r="7" fill="#16A34A"/>
        <polygon points="${x},${y + 92} ${x - 8},${y + 114} ${x + 8},${y + 114}" fill="#E11D48"/>
      `;
    })
    .join("");
  return `
    <g>
      <path d="M ${W * 0.06} ${yTop + 34} Q ${W * 0.22} ${yTop + 112} ${W * 0.36} ${yTop + 42} Q ${W * 0.5} ${yTop + 98} ${W * 0.64} ${yTop + 42} Q ${W * 0.78} ${yTop + 112} ${W * 0.94} ${yTop + 34}"
        fill="none" stroke="#15803D" stroke-width="5"/>
      ${tassels}
      ${blooms}
    </g>
  `;
}

/**
 * Intricate 16-petal Golden Henna Mandala medallion
 */
function hennaMandala(cx, cy, r = 92, accent = "#F4C95D") {
  const petals = Array.from({ length: 16 }, (_, i) => {
    const deg = i * 22.5;
    return `
      <g transform="rotate(${deg} ${cx} ${cy})">
        <path d="M ${cx} ${cy - r * 0.28} Q ${cx + r * 0.16} ${cy - r * 0.66} ${cx} ${cy - r} Q ${cx - r * 0.16} ${cy - r * 0.66} ${cx} ${cy - r * 0.28} Z"
          fill="none" stroke="${accent}" stroke-width="2.2"/>
        <circle cx="${cx}" cy="${cy - r * 0.84}" r="3.2" fill="${accent}"/>
      </g>
    `;
  }).join("");
  return `
    <g opacity="0.92">
      <circle cx="${cx}" cy="${cy}" r="${r * 1.06}" fill="none" stroke="${accent}" stroke-width="1.5" stroke-dasharray="4 6"/>
      ${petals}
      <circle cx="${cx}" cy="${cy}" r="${r * 0.34}" fill="none" stroke="${accent}" stroke-width="2.4"/>
      <circle cx="${cx}" cy="${cy}" r="${r * 0.16}" fill="${accent}"/>
    </g>
  `;
}

/**
 * Regal Mughal Palace Dome & Wedding Rings Crest
 */
function weddingCrest(cx, cy, scale = 1) {
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      <circle cx="0" cy="0" r="64" fill="none" stroke="url(#goldLeaf)" stroke-width="1.8" stroke-dasharray="4 6"/>
      <circle cx="-18" cy="4" r="28" fill="none" stroke="url(#goldLeaf)" stroke-width="5.5"/>
      <circle cx="18" cy="4" r="28" fill="none" stroke="url(#goldLeaf)" stroke-width="5.5"/>
      <polygon points="-18,-36 -8,-24 -18,-15 -28,-24" fill="#FFFDF6" stroke="url(#goldLeaf)" stroke-width="1.8"/>
      <path d="M -52 44 Q 0 62 52 44" fill="none" stroke="url(#goldLeaf)" stroke-width="2.2"/>
      <circle cx="0" cy="52" r="4" fill="#F4D484"/>
    </g>
  `;
}

/**
 * Hanging Moroccan Lanterns & Crescent for Eid / Iftar Invitations
 */
function lanternCrown(cx, yTop = 28) {
  const one = (lx, len, sc) => {
    const y = yTop + len;
    return `
      <line x1="${lx}" y1="${yTop}" x2="${lx}" y2="${y}" stroke="url(#goldLeaf)" stroke-width="2"/>
      <g transform="translate(${lx},${y}) scale(${sc})">
        <circle cx="0" cy="46" r="48" fill="#FFD977" opacity="0.22"/>
        <path d="M -18 18 Q 0 -4 18 18 Z" fill="#D4A039"/>
        <polygon points="-22,18 22,18 17,68 -17,68" fill="#FFF3C4" fill-opacity="0.9" stroke="#C8932E" stroke-width="2.4"/>
        <path d="M 0 32 C 7 42 5 54 0 54 C -5 54 -7 42 0 32 Z" fill="#FF9F1C"/>
        <polygon points="-18,68 18,68 0,86" fill="#D4A039"/>
      </g>
    `;
  };
  return `
    <g>
      ${one(cx - 190, 42, 0.85)}
      ${one(cx + 190, 42, 0.85)}
      <path d="M ${cx + 10} ${yTop + 42} A 34 34 0 1 0 ${cx + 10} ${yTop + 110} A 26 26 0 1 1 ${cx + 10} ${yTop + 42} Z" fill="url(#goldLeaf)"/>
    </g>
  `;
}

function partyCrown(cx, cy, accent = "#E66D4B") {
  return `
    <g transform="translate(${cx},${cy})">
      <ellipse cx="-68" cy="-12" rx="26" ry="34" fill="${accent}"/>
      <ellipse cx="-32" cy="-26" rx="22" ry="28" fill="#F2C96B"/>
      <ellipse cx="68" cy="-12" rx="26" ry="34" fill="#2B8A7E"/>
      <ellipse cx="32" cy="-26" rx="22" ry="28" fill="#E07B9B"/>
      <line x1="-68" y1="22" x2="-58" y2="66" stroke="#E6C36B" stroke-width="1.8"/>
      <line x1="68" y1="22" x2="58" y2="66" stroke="#E6C36B" stroke-width="1.8"/>
      <polygon points="0,-54 6,-38 22,-32 6,-26 0,-10 -6,-26 -22,-32 -6,-38" fill="#F4D484"/>
    </g>
  `;
}

function babyCrown(cx, cy) {
  return `
    <g transform="translate(${cx},${cy})">
      <path d="M 10 -44 A 40 40 0 1 0 10 36 A 31 31 0 1 1 10 -44 Z" fill="url(#goldLeaf)"/>
      <circle cx="-74" cy="14" r="20" fill="#FFFFFF" opacity="0.9"/>
      <circle cx="-54" cy="6" r="26" fill="#FFFFFF" opacity="0.9"/>
      <circle cx="-32" cy="14" r="18" fill="#FFFFFF" opacity="0.9"/>
      <circle cx="52" cy="14" r="18" fill="#FFFFFF" opacity="0.9"/>
      <circle cx="72" cy="6" r="24" fill="#FFFFFF" opacity="0.9"/>
      <circle cx="92" cy="14" r="16" fill="#FFFFFF" opacity="0.9"/>
      <polygon points="24,-40 28,-30 38,-26 28,-22 24,-12 20,-22 10,-26 20,-30" fill="#E9C263"/>
    </g>
  `;
}

function renderCrownMotif(kind, cx, cy, W, accent) {
  switch (kind) {
    case "dholki":
      return `${marigoldGarland(W, 24)}${dholakDrum(cx, cy + 20, 0.92)}`;
    case "mehndi":
      return `${marigoldGarland(W, 24)}${hennaMandala(cx, cy + 16, 72, "#F6D472")}`;
    case "wedding":
    case "engagement":
      return weddingCrest(cx, cy + 8, 1.0);
    case "eid":
      return lanternCrown(cx, 26);
    case "baby":
      return babyCrown(cx, cy + 10);
    default:
      return partyCrown(cx, cy + 12, accent);
  }
}

const INVITATION_CATS = [
  {
    slug: "wedding-invitations",
    event: "Wedding Invitation",
    motif: "wedding",
    title: "Nikah & Wedding Invitation",
    name: "Aisha & Bilal",
    message: "Together with our families, we joyfully invite you to celebrate our Nikah & Wedding reception.",
    date: "Saturday, 24 October 2026 · 7:30 PM",
    venue: "Royal Palm Golf & Country Club, Lahore",
    rsvp: "RSVP: +92 300 1234567 · Formal Traditional Attire",
    bgDeep: "#0E332B",
    bgWarm: "#641729",
    bgSoft: "#FAF4EA",
    accent: "#D9A441",
    inkDark: "#1A2924",
    inkMuted: "#56635E",
    arts: ["islamic-gold", "renoir-roses", "ott-brocade", "redoute-rose", "silk-kaftan"],
  },
  {
    slug: "dholki-invitations",
    event: "Dholki Invitation",
    motif: "dholki",
    title: "You're Invited to the Dholki Night",
    name: "Zara & Hamza",
    message: "Let the wedding festivities begin! Join us for an evening of dholak beats, folk songs, chai, and joy.",
    date: "Thursday, 15 October 2026 · 8:00 PM Onwards",
    venue: "The Garden Courtyard, 14-B Gulberg III",
    rsvp: "RSVP: Khan Family · Festive Yellows & Brights",
    bgDeep: "#143D33",
    bgWarm: "#7A1E3E",
    bgSoft: "#FFF6E3",
    accent: "#F2A922",
    inkDark: "#241914",
    inkMuted: "#6A5344",
    arts: ["ott-brocade", "silk-kaftan", "islamic-gold", "peony-silk", "william-morris"],
  },
  {
    slug: "mehndi-invitations",
    event: "Mehndi Invitation",
    motif: "mehndi",
    title: "Mehndi & Henna Celebration",
    name: "Sana & Usman",
    message: "With marigold blooms and festive rhythms, we warmly invite you to grace our Mehndi night.",
    date: "Friday, 16 October 2026 · 7:30 PM Onwards",
    venue: "Pearl Continental Grand Lawn, Mall Road",
    rsvp: "RSVP: +92 321 7654321 · Emerald, Mustard & Gold",
    bgDeep: "#0B4635",
    bgWarm: "#8A2444",
    bgSoft: "#FDF4DD",
    accent: "#EAB308",
    inkDark: "#142B22",
    inkMuted: "#4E665C",
    arts: ["silk-kaftan", "islamic-gold", "ott-brocade", "peony-silk", "redoute-bengal"],
  },
  {
    slug: "birthday-invitations",
    event: "Birthday Invitation",
    motif: "party",
    title: "You're Invited to a Birthday Bash!",
    name: "Maya Turns 25",
    message: "Join us for dinner, birthday cake, music, and unforgettable memories as we celebrate together!",
    date: "Saturday, 12 September 2026 · 7:00 PM",
    venue: "The Conservatory Rooftop, 42 Oak Avenue",
    rsvp: "RSVP to Maya by 5 Sept · Smart Festive",
    bgDeep: "#122C3B",
    bgWarm: "#5E1C36",
    bgSoft: "#FCF4E6",
    accent: "#E66D4B",
    inkDark: "#16252E",
    inkMuted: "#536570",
    arts: ["dutch-night", "redoute-rose", "william-morris", "peony-silk", "ott-brocade"],
  },
  {
    slug: "engagement-invitations",
    event: "Engagement Invitation",
    motif: "engagement",
    title: "Engagement & Ring Ceremony",
    name: "Nadia & Omar",
    message: "Together with our families, we warmly request your presence as we celebrate our Engagement.",
    date: "Sunday, 8 November 2026 · 6:30 PM",
    venue: "Serena Hotel Ballroom, Islamabad",
    rsvp: "RSVP: +92 333 9876543 · Evening Formal",
    bgDeep: "#1B2542",
    bgWarm: "#691E36",
    bgSoft: "#FBF3F1",
    accent: "#D9A44C",
    inkDark: "#241921",
    inkMuted: "#685560",
    arts: ["renoir-roses", "peony-silk", "redoute-bengal", "silk-kaftan", "islamic-gold"],
  },
  {
    slug: "baby-shower-invitations",
    event: "Baby Shower Invitation",
    motif: "baby",
    title: "Oh Baby! Baby Shower",
    name: "Honouring Emily & Mark",
    message: "A sweet little blessing is on the way! Join us for brunch, treats, and warm wishes for the parents-to-be.",
    date: "Sunday, 20 September 2026 · 11:30 AM",
    venue: "The Sunroom Cafe, 18 Blossom Lane",
    rsvp: "RSVP to Claire · Pastel Casual Attire",
    bgDeep: "#2A4B5C",
    bgWarm: "#6B4E5C",
    bgSoft: "#F4F8FA",
    accent: "#D9A85B",
    inkDark: "#1C303B",
    inkMuted: "#5B6E78",
    arts: ["monet-lilies", "peony-silk", "redoute-rose", "redoute-bengal", "william-morris"],
  },
  {
    slug: "eid-iftar-invitations",
    event: "Eid & Iftar Invitation",
    motif: "eid",
    title: "Ramadan Iftar & Eid Dinner",
    name: "Hosted by The Ahmed Family",
    message: "We warmly invite you and your family to join us for a blessed evening of dinner, gratitude, and togetherness.",
    date: "Friday, 27 March 2026 · 6:15 PM (Maghrib)",
    venue: "Residence 24, Crescent Park Drive",
    rsvp: "RSVP: +1 (555) 234-5678 · Family Welcome",
    bgDeep: "#0B3A30",
    bgWarm: "#142742",
    bgSoft: "#F2F7F4",
    accent: "#E4B547",
    inkDark: "#102B25",
    inkMuted: "#4C6961",
    arts: ["islamic-gold", "silk-kaftan", "ott-brocade", "william-morris", "peony-silk"],
  },
  {
    slug: "party-invitations",
    event: "Party Invitation",
    motif: "party",
    title: "You're Invited to Celebrate!",
    name: "Graduation & Dinner Gala",
    message: "Please be our guest for an evening of good company, delicious food, and joyful celebration.",
    date: "Saturday, 19 December 2026 · 7:30 PM",
    venue: "Grand Heritage Terrace, Downtown",
    rsvp: "RSVP by 10 Dec · Cocktail / Festive Wear",
    bgDeep: "#162642",
    bgWarm: "#4B1E46",
    bgSoft: "#F7F3EC",
    accent: "#E3B04B",
    inkDark: "#172236",
    inkMuted: "#546075",
    arts: ["dutch-night", "ott-brocade", "william-morris", "islamic-gold", "renoir-roses"],
  },
];

function buildInviteTexts(cat, isDark, layout, hasPhoto) {
  const cTitle = isDark ? "#F4D484" : cat.bgWarm;
  const cName = isDark ? "#FFFDF7" : cat.inkDark;
  const cMsg = isDark ? "#EAE5D8" : cat.inkMuted;
  const cDate = isDark ? "#F4D484" : cat.bgDeep;
  const cVenue = isDark ? "#FFF8EC" : cat.inkDark;
  const cRsvp = isDark ? "#D7CEBC" : cat.inkMuted;

  if (layout === "landscape") {
    return [
      { key: "title", default: cat.title, x: 72, y: 12, font: "Inter", size: 22, color: cTitle, align: "center" },
      { key: "name", default: cat.name, x: 72, y: 24, font: "Playfair Display", size: 42, color: cName, align: "center" },
      { key: "message", default: cat.message, x: 72, y: 42, font: "Inter", size: 17, color: cMsg, align: "center" },
      { key: "date", default: cat.date, x: 72, y: 63, font: "Inter", size: 18, color: cDate, align: "center" },
      { key: "venue", default: cat.venue, x: 72, y: 73, font: "Inter", size: 16, color: cVenue, align: "center" },
      { key: "rsvp", default: cat.rsvp, x: 72, y: 84, font: "Inter", size: 14, color: cRsvp, align: "center" },
    ];
  }

  if (hasPhoto) {
    return [
      { key: "title", default: cat.title, x: 50, y: 5.5, font: "Playfair Display", size: 36, color: cTitle, align: "center" },
      { key: "name", default: cat.name, x: 50, y: 58.5, font: "Playfair Display", size: 46, color: cName, align: "center" },
      { key: "message", default: cat.message, x: 50, y: 67.5, font: "Inter", size: 20, color: cMsg, align: "center" },
      { key: "date", default: cat.date, x: 50, y: 78.5, font: "Inter", size: 21, color: cDate, align: "center" },
      { key: "venue", default: cat.venue, x: 50, y: 84.5, font: "Inter", size: 19, color: cVenue, align: "center" },
      { key: "rsvp", default: cat.rsvp, x: 50, y: 90.5, font: "Inter", size: 16, color: cRsvp, align: "center" },
    ];
  }

  if (layout === "square") {
    return [
      { key: "title", default: cat.title, x: 50, y: 24, font: "Inter", size: 24, color: cTitle, align: "center" },
      { key: "name", default: cat.name, x: 50, y: 33, font: "Playfair Display", size: 54, color: cName, align: "center" },
      { key: "message", default: cat.message, x: 50, y: 48, font: "Inter", size: 22, color: cMsg, align: "center" },
      { key: "date", default: cat.date, x: 50, y: 67, font: "Inter", size: 23, color: cDate, align: "center" },
      { key: "venue", default: cat.venue, x: 50, y: 75, font: "Inter", size: 20, color: cVenue, align: "center" },
      { key: "rsvp", default: cat.rsvp, x: 50, y: 84, font: "Inter", size: 17, color: cRsvp, align: "center" },
    ];
  }

  // Portrait Luxury Full Suite
  return [
    { key: "title", default: cat.title, x: 50, y: 26.5, font: "Inter", size: 24, color: cTitle, align: "center" },
    { key: "name", default: cat.name, x: 50, y: 34.5, font: "Playfair Display", size: 54, color: cName, align: "center" },
    { key: "message", default: cat.message, x: 50, y: 48.5, font: "Inter", size: 22, color: cMsg, align: "center" },
    { key: "date", default: cat.date, x: 50, y: 66.5, font: "Inter", size: 23, color: cDate, align: "center" },
    { key: "venue", default: cat.venue, x: 50, y: 74.5, font: "Inter", size: 20, color: cVenue, align: "center" },
    { key: "rsvp", default: cat.rsvp, x: 50, y: 84.5, font: "Inter", size: 17, color: cRsvp, align: "center" },
  ];
}

const INVITE_STYLES = [
  { index: 1, slug: "royal-mughal-arch", label: "Royal Mughal Gold Arch", layout: "portrait", width: 900, height: 1200, isDark: true, photoWindow: null, variant: "mughal-dark", artIdx: 0 },
  { index: 2, slug: "botanical-vellum-suite", label: "Botanical Vellum Suite", layout: "portrait", width: 900, height: 1200, isDark: false, photoWindow: null, variant: "vellum-suite", artIdx: 1 },
  { index: 3, slug: "illuminated-manuscript", label: "Illuminated Gold Manuscript", layout: "portrait", width: 900, height: 1200, isDark: false, photoWindow: null, variant: "manuscript-gold", artIdx: 2 },
  { index: 4, slug: "festive-garland-arch", label: "Festive Velvet Palace", layout: "portrait", width: 900, height: 1200, isDark: true, photoWindow: null, variant: "velvet-palace", artIdx: 3 },
  { index: 5, slug: "photo-arch-invite", label: "Photo Arch Invitation", layout: "portrait", width: 900, height: 1200, isDark: true, photoWindow: { x: 24, y: 14, width: 52, height: 41, shape: "arch" }, variant: "photo-arch", artIdx: 0 },
  { index: 6, slug: "art-deco-gala", label: "Art Deco Gold Foil", layout: "portrait", width: 900, height: 1200, isDark: true, photoWindow: null, variant: "art-deco-invite", artIdx: 4 },
  { index: 7, slug: "ivory-silk-keepsake", label: "Ivory Silk & Gold Leaf", layout: "portrait", width: 900, height: 1200, isDark: false, photoWindow: null, variant: "ivory-silk", artIdx: 3 },
  { index: 8, slug: "photo-medallion-invite", label: "Photo Medallion Invite", layout: "portrait", width: 900, height: 1200, isDark: false, photoWindow: { x: 26, y: 15, width: 48, height: 36, shape: "circle" }, variant: "photo-medallion", artIdx: 1 },
  { index: 9, slug: "square-whatsapp-invite", label: "Square WhatsApp Suite", layout: "square", width: 1080, height: 1080, isDark: true, photoWindow: null, variant: "square-royal", artIdx: 2 },
  { index: 10, slug: "landscape-formal-suite", label: "Widescreen Formal Suite", layout: "landscape", width: 1280, height: 720, isDark: false, photoWindow: null, variant: "landscape-formal", artIdx: 0 },
];

function buildWindowClipSvg(win, W, H) {
  const x = (win.x / 100) * W;
  const y = (win.y / 100) * H;
  const w = (win.width / 100) * W;
  const h = (win.height / 100) * H;
  const cx = x + w / 2;
  const cy = y + h / 2;
  if (win.shape === "arch") {
    const r = Math.min(w / 2, h);
    return `<path d="M ${x} ${y + h} L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} L ${x + w} ${y + h} Z" />`;
  }
  const r = Math.min(w, h) / 2;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" />`;
}

function ornamentalDivider(cx, y, halfW = 140) {
  return `
    <g>
      <line x1="${cx - halfW}" y1="${y}" x2="${cx - 16}" y2="${y}" stroke="url(#goldLeaf)" stroke-width="2"/>
      <polygon points="${cx},${y - 8} ${cx + 10},${y} ${cx},${y + 8} ${cx - 10},${y}" fill="url(#goldLeaf)"/>
      <line x1="${cx + 16}" y1="${y}" x2="${cx + halfW}" y2="${y}" stroke="url(#goldLeaf)" stroke-width="2"/>
    </g>
  `;
}

async function renderInvitationComposite(style, cat) {
  const W = style.width;
  const H = style.height;
  const artKey = cat.arts[style.artIdx % cat.arts.length];
  const crown = renderCrownMotif(cat.motif, W / 2, 168, W, cat.accent);

  switch (style.variant) {
    case "mughal-dark": {
      const archOuter = mughalArchPath(52, 54, W - 104, H - 108);
      const archInner = mughalArchPath(72, 76, W - 144, H - 152);
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${GOLD_DEFS}
        <radialGradient id="rg" cx="50%" cy="32%" r="72%"><stop offset="0%" stop-color="${cat.bgDeep}"/><stop offset="100%" stop-color="#071512"/></radialGradient>
      </defs>
        <rect width="${W}" height="${H}" fill="url(#rg)"/>
        <rect x="24" y="24" width="${W - 48}" height="${H - 48}" rx="16" fill="none" stroke="url(#goldLeaf)" stroke-width="2.6" opacity="0.82"/>
        <path d="${archOuter}" fill="#081C18" fill-opacity="0.58" stroke="url(#goldLeaf)" stroke-width="4.5"/>
        <path d="${archInner}" fill="none" stroke="url(#goldLeaf)" stroke-width="1.5" opacity="0.7"/>
        ${crown}
        ${ornamentalDivider(W / 2, 748, 150)}
        ${ornamentalDivider(W / 2, 980, 90)}
      </svg>`);
      return sharp(svg).png().toBuffer();
    }

    case "vellum-suite": {
      const bgArt = await getArt(artKey, W, H);
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${GOLD_DEFS}</defs>
        <rect x="64" y="64" width="${W - 128}" height="${H - 128}" rx="22" fill="#FFFDF9" fill-opacity="0.93" stroke="url(#goldLeaf)" stroke-width="3.5"/>
        <rect x="82" y="82" width="${W - 164}" height="${H - 164}" rx="16" fill="none" stroke="url(#goldLeaf)" stroke-width="1.4" opacity="0.72"/>
        ${crown}
        ${ornamentalDivider(W / 2, 748, 140)}
        ${ornamentalDivider(W / 2, 978, 86)}
      </svg>`);
      return sharp(bgArt).modulate({ saturation: 1.08 }).composite([{ input: svg }]).png().toBuffer();
    }

    case "manuscript-gold": {
      const bgArt = await getArt(artKey, W, H);
      const archInner = mughalArchPath(88, 92, W - 176, H - 184);
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${GOLD_DEFS}</defs>
        <rect x="34" y="34" width="${W - 68}" height="${H - 68}" rx="16" fill="none" stroke="url(#goldLeaf)" stroke-width="3"/>
        <path d="${archInner}" fill="#FFFDF8" fill-opacity="0.95" stroke="url(#goldLeaf)" stroke-width="4.5"/>
        ${crown}
        ${ornamentalDivider(W / 2, 748, 145)}
        ${ornamentalDivider(W / 2, 978, 84)}
      </svg>`);
      return sharp(bgArt).modulate({ brightness: 0.92, saturation: 1.1 }).composite([{ input: svg }]).png().toBuffer();
    }

    case "velvet-palace": {
      const archOuter = mughalArchPath(56, 62, W - 112, H - 124);
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${GOLD_DEFS}
        <radialGradient id="vp" cx="50%" cy="28%" r="76%"><stop offset="0%" stop-color="${cat.bgWarm}"/><stop offset="100%" stop-color="#1D0810"/></radialGradient>
      </defs>
        <rect width="${W}" height="${H}" fill="url(#vp)"/>
        <rect x="26" y="26" width="${W - 52}" height="${H - 52}" rx="16" fill="none" stroke="url(#goldLeaf)" stroke-width="2.6"/>
        <path d="${archOuter}" fill="#14060B" fill-opacity="0.45" stroke="url(#goldLeaf)" stroke-width="4"/>
        ${crown}
        ${ornamentalDivider(W / 2, 748, 150)}
        ${ornamentalDivider(W / 2, 980, 90)}
      </svg>`);
      return sharp(svg).png().toBuffer();
    }

    case "photo-arch": {
      const bgArt = await getArt(artKey, W, H);
      const win = style.photoWindow;
      const x = (win.x / 100) * W, y = (win.y / 100) * H, w = (win.width / 100) * W, h = (win.height / 100) * H, r = w / 2;
      const arch = `M ${x} ${y + h} L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} L ${x + w} ${y + h} Z`;
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${GOLD_DEFS}
        <linearGradient id="pt" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#091512" stop-opacity="0.82"/><stop offset="100%" stop-color="#091512" stop-opacity="0.1"/></linearGradient>
        <linearGradient id="pb" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#091512" stop-opacity="0.1"/><stop offset="20%" stop-color="#091512" stop-opacity="0.88"/><stop offset="100%" stop-color="#091512" stop-opacity="0.96"/></linearGradient>
      </defs>
        <rect width="${W}" height="240" fill="url(#pt)"/><rect y="600" width="${W}" height="600" fill="url(#pb)"/>
        <rect x="28" y="28" width="${W - 56}" height="${H - 56}" rx="16" fill="none" stroke="url(#goldLeaf)" stroke-width="2.6"/>
        <path d="${arch}" fill="#EFECE4"/><path d="${arch}" fill="none" stroke="url(#goldLeaf)" stroke-width="7"/>
        ${ornamentalDivider(W / 2, 922, 120)}
      </svg>`);
      return sharp(bgArt).modulate({ brightness: 0.85 }).composite([{ input: svg }]).png().toBuffer();
    }

    case "art-deco-invite": {
      const rays = Array.from({ length: 20 }, (_, i) => {
        const a = (i / 20) * Math.PI * 2;
        return `<line x1="${W / 2}" y1="210" x2="${W / 2 + Math.cos(a) * 760}" y2="${210 + Math.sin(a) * 760}" stroke="#E6C36B" stroke-width="1.2" opacity="0.12"/>`;
      }).join("");
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${GOLD_DEFS}</defs>
        <rect width="${W}" height="${H}" fill="${cat.bgDeep}"/>${rays}
        <path d="M 34 86 L 86 34 L ${W - 86} 34 L ${W - 34} 86 L ${W - 34} ${H - 86} L ${W - 86} ${H - 34} L 86 ${H - 34} L 34 ${H - 86} Z" fill="none" stroke="url(#goldLeaf)" stroke-width="3.6"/>
        <path d="M 52 98 L 98 52 L ${W - 98} 52 L ${W - 52} 98 L ${W - 52} ${H - 98} L ${W - 98} ${H - 52} L 98 ${H - 52} L 52 ${H - 98} Z" fill="none" stroke="url(#goldLeaf)" stroke-width="1.4" opacity="0.68"/>
        ${crown}
        ${ornamentalDivider(W / 2, 748, 150)}
        ${ornamentalDivider(W / 2, 980, 90)}
      </svg>`);
      return sharp(svg).png().toBuffer();
    }

    case "ivory-silk": {
      const archInner = mughalArchPath(62, 62, W - 124, H - 124);
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${GOLD_DEFS}
        <radialGradient id="iv" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#FFFDF9"/><stop offset="100%" stop-color="${cat.bgSoft}"/></radialGradient>
      </defs>
        <rect width="${W}" height="${H}" fill="url(#iv)"/>
        <rect x="28" y="28" width="${W - 56}" height="${H - 56}" rx="18" fill="none" stroke="url(#goldLeaf)" stroke-width="2.4"/>
        <path d="${archInner}" fill="#FFFFFF" fill-opacity="0.72" stroke="url(#goldLeaf)" stroke-width="3.5"/>
        ${crown}
        ${ornamentalDivider(W / 2, 748, 145)}
        ${ornamentalDivider(W / 2, 978, 88)}
      </svg>`);
      return sharp(svg).png().toBuffer();
    }

    case "photo-medallion": {
      const bgArt = await getArt(artKey, W, H);
      const win = style.photoWindow;
      const x = (win.x / 100) * W, y = (win.y / 100) * H, w = (win.width / 100) * W, h = (win.height / 100) * H;
      const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) / 2;
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${GOLD_DEFS}</defs>
        <rect x="38" y="38" width="${W - 76}" height="${H - 76}" rx="20" fill="#FFFDF9" fill-opacity="0.9" stroke="url(#goldLeaf)" stroke-width="3"/>
        <circle cx="${cx}" cy="${cy}" r="${r + 16}" fill="none" stroke="url(#goldLeaf)" stroke-width="1.8" stroke-dasharray="5 6"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="#EFECE4" stroke="url(#goldLeaf)" stroke-width="7"/>
        ${ornamentalDivider(W / 2, 922, 120)}
      </svg>`);
      return sharp(bgArt).composite([{ input: svg }]).png().toBuffer();
    }

    case "square-royal": {
      const archInner = mughalArchPath(64, 52, W - 128, H - 104);
      const sqCrown = renderCrownMotif(cat.motif, W / 2, 140, W, cat.accent);
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${GOLD_DEFS}
        <radialGradient id="sq" cx="50%" cy="30%" r="74%"><stop offset="0%" stop-color="${cat.bgDeep}"/><stop offset="100%" stop-color="#091614"/></radialGradient>
      </defs>
        <rect width="${W}" height="${H}" fill="url(#sq)"/>
        <rect x="26" y="26" width="${W - 52}" height="${H - 52}" rx="18" fill="none" stroke="url(#goldLeaf)" stroke-width="2.6"/>
        <path d="${archInner}" fill="#091B18" fill-opacity="0.45" stroke="url(#goldLeaf)" stroke-width="4"/>
        ${sqCrown}
        ${ornamentalDivider(W / 2, 682, 150)}
        ${ornamentalDivider(W / 2, 876, 86)}
      </svg>`);
      return sharp(svg).png().toBuffer();
    }

    default: {
      // landscape-formal
      const bgArt = await getArt(artKey, 560, H);
      const lCrown = renderCrownMotif(cat.motif, 280, 320, 560, cat.accent);
      const base = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${GOLD_DEFS}</defs>
        <rect width="${W}" height="${H}" fill="#FFFDF8"/>
        <rect x="26" y="26" width="${W - 52}" height="${H - 52}" rx="16" fill="none" stroke="url(#goldLeaf)" stroke-width="2.6"/>
        <rect x="580" y="48" width="656" height="${H - 96}" rx="14" fill="${cat.bgSoft}" fill-opacity="0.65" stroke="url(#goldLeaf)" stroke-width="1.6"/>
        ${ornamentalDivider(920, 424, 120)}
      </svg>`);
      const leftTint = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="560" height="${H}"><defs>${GOLD_DEFS}</defs>
        <rect width="560" height="${H}" fill="${cat.bgDeep}" fill-opacity="0.58"/>
        <rect x="26" y="26" width="508" height="${H - 52}" rx="14" fill="none" stroke="url(#goldLeaf)" stroke-width="3"/>
        ${lCrown}
      </svg>`);
      const leftPanel = await sharp(bgArt).composite([{ input: leftTint }]).png().toBuffer();
      return sharp(base).composite([{ input: leftPanel, left: 0, top: 0 }]).png().toBuffer();
    }
  }
}

async function generateInvite(style, cat) {
  const shortCat = cat.slug.replace(/-invitations$/, "-invite");
  const templateId = `${shortCat}-${style.slug}-${String(style.index).padStart(2, "0")}`;
  const W = style.width;
  const H = style.height;

  const publicDir = path.join(ROOT, "public", "templates", cat.slug);
  await mkdir(publicDir, { recursive: true });
  const webpPath = path.join(publicDir, `${templateId}.webp`);
  const overlayPath = path.join(publicDir, `${templateId}-overlay.webp`);

  const compositePng = await renderInvitationComposite(style, cat);
  await sharp(compositePng).webp({ quality: 84, effort: 4 }).toFile(webpPath);

  if (style.photoWindow) {
    const clipMarkup = buildWindowClipSvg(style.photoWindow, W, H);
    const maskSvg = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="white"/><g fill="black">${clipMarkup}</g></svg>`,
    );
    const [alphaBuf, { data: srcBuf, info }] = await Promise.all([
      sharp(maskSvg).resize(W, H, { fit: "fill" }).extractChannel(0).raw().toBuffer(),
      sharp(compositePng).removeAlpha().raw().toBuffer({ resolveWithObject: true }),
    ]);
    const overlay = Buffer.alloc(W * H * 4);
    for (let i = 0; i < W * H; i += 1) {
      const s = i * info.channels;
      const o = i * 4;
      overlay[o] = srcBuf[s];
      overlay[o + 1] = srcBuf[s + 1];
      overlay[o + 2] = srcBuf[s + 2];
      overlay[o + 3] = alphaBuf[i];
    }
    await sharp(overlay, { raw: { width: W, height: H, channels: 4 } })
      .webp({ quality: 84, alphaQuality: 96, effort: 4 })
      .toFile(overlayPath);
  }

  return {
    id: templateId,
    occasion: cat.event,
    category: cat.slug,
    title: `${cat.event} — ${style.label}`,
    layout: style.layout,
    isInvitation: true,
    isPremium: false,
    background: `/templates/${cat.slug}/${templateId}.webp`,
    width: W,
    height: H,
    texts: buildInviteTexts(cat, style.isDark, style.layout, Boolean(style.photoWindow)),
    photo: { x: 50, y: 34, width: 52, height: 40, shape: "rounded" },
    photoWindow: style.photoWindow,
    alt: `${cat.event} ${style.label.toLowerCase()} template`,
  };
}

async function main() {
  const catalogPath = path.join(ROOT, "data", "templates-catalog.json");
  const existing = JSON.parse(await readFile(catalogPath, "utf8"));
  const inviteSlugs = new Set(INVITATION_CATS.map((c) => c.slug));
  const preserved = existing.filter((t) => !inviteSlugs.has(t.category));

  const generatedAll = [];
  for (const cat of INVITATION_CATS) {
    const batch = await Promise.all(INVITE_STYLES.map((st) => generateInvite(st, cat)));
    generatedAll.push(...batch);
    console.log(`Built ${batch.length} luxury invitations for ${cat.slug}`);
  }

  const merged = [...preserved, ...generatedAll];
  await writeFile(catalogPath, `${JSON.stringify(merged)}\n`, "utf8");
  console.log(`Done! Added ${generatedAll.length} designer invitation templates (catalog total: ${merged.length}).`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
