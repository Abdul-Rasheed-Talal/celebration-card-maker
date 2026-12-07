import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const CARD_WIDTH = 900;
const CARD_HEIGHT = 1200;

/**
 * Curated occasion palettes, default greetings, and authentic visual motifs.
 * Every palette is tuned for print-stationery warmth and crisp WCAG contrast.
 */
const OCCASION_THEMES = {
  "anniversary-cards": {
    headline: "Happy Anniversary",
    message: "Wishing you many more years of love, laughter, and shared memories.",
    darkBg: "#3D1824",
    darkBg2: "#260D16",
    lightBg: "#FCF8F2",
    softBg: "#F7ECEE",
    accent: "#D4A853",
    accent2: "#B85D6E",
    inkDark: "#2A151B",
    inkMuted: "#6B4B53",
    motif: "hearts-wreath",
  },
  "birthday-cards": {
    headline: "Happy Birthday",
    message: "Wishing you a joyful day and a wonderful year ahead.",
    darkBg: "#12353A",
    darkBg2: "#0B2226",
    lightBg: "#FDFBF5",
    softBg: "#EFF6F3",
    accent: "#D9A441",
    accent2: "#D96B52",
    inkDark: "#152B2E",
    inkMuted: "#51696C",
    motif: "celebration-burst",
  },
  "christmas-cards": {
    headline: "Merry Christmas",
    message: "Sending warmth, peace, and joyful wishes to you and your loved ones.",
    darkBg: "#17382B",
    darkBg2: "#0E241C",
    lightBg: "#FCF9F2",
    softBg: "#F3EFE6",
    accent: "#CFA349",
    accent2: "#9E2A2B",
    inkDark: "#172E24",
    inkMuted: "#53665C",
    motif: "evergreen-star",
  },
  "congratulations-cards": {
    headline: "Congratulations",
    message: "So proud of everything you have worked for and achieved.",
    darkBg: "#182940",
    darkBg2: "#0F1B2C",
    lightBg: "#FCFAF4",
    softBg: "#EEF2F7",
    accent: "#D4A647",
    accent2: "#3B6A8C",
    inkDark: "#152336",
    inkMuted: "#506075",
    motif: "laurel-crest",
  },
  "diwali-cards": {
    headline: "Happy Diwali",
    message: "May the festival of lights bring peace, brightness, and joy to your home.",
    darkBg: "#2E173B",
    darkBg2: "#1B0D24",
    lightBg: "#FDF8EE",
    softBg: "#F9EFE0",
    accent: "#E3A83B",
    accent2: "#C85A32",
    inkDark: "#2A1733",
    inkMuted: "#6A5173",
    motif: "diya-lotus",
  },
  "easter-cards": {
    headline: "Happy Easter",
    message: "Wishing you a bright, peaceful spring filled with hope and joy.",
    darkBg: "#274038",
    darkBg2: "#192B25",
    lightBg: "#FDFBF4",
    softBg: "#F0F5EE",
    accent: "#C99F4A",
    accent2: "#7A9E7E",
    inkDark: "#21332C",
    inkMuted: "#5B6E66",
    motif: "spring-blossom",
  },
  "eid-cards": {
    headline: "Eid Mubarak",
    message: "Wishing you and your family peace, joy, and countless blessings.",
    darkBg: "#0E3830",
    darkBg2: "#08241F",
    lightBg: "#FCF9F1",
    softBg: "#EDF4F0",
    accent: "#D8AE52",
    accent2: "#1B6B5A",
    inkDark: "#102B25",
    inkMuted: "#4C6660",
    motif: "crescent-lantern",
  },
  "fathers-day-cards": {
    headline: "Happy Father's Day",
    message: "Thank you for your steady care, wisdom, and encouragement every day.",
    darkBg: "#1E2D3B",
    darkBg2: "#131D27",
    lightBg: "#FAF8F3",
    softBg: "#EEF1F3",
    accent: "#C59849",
    accent2: "#4A667D",
    inkDark: "#1B2833",
    inkMuted: "#556470",
    motif: "heritage-compass",
  },
  "freedom-day-cards": {
    headline: "Happy Freedom Day",
    message: "Celebrating heritage, unity, and bright hopes for the future.",
    darkBg: "#14372E",
    darkBg2: "#0C231D",
    lightBg: "#FCFBF6",
    softBg: "#EDF4F0",
    accent: "#D1A346",
    accent2: "#2C7A5B",
    inkDark: "#142B24",
    inkMuted: "#4E665E",
    motif: "rising-sun-olive",
  },
  "get-well-cards": {
    headline: "Get Well Soon",
    message: "Thinking of you and wishing you gentle rest and brighter days ahead.",
    darkBg: "#23403C",
    darkBg2: "#162A27",
    lightBg: "#FDFCF7",
    softBg: "#EEF5F2",
    accent: "#C49A48",
    accent2: "#5F9487",
    inkDark: "#1C302D",
    inkMuted: "#576E6A",
    motif: "botanical-sprig",
  },
  "graduation-cards": {
    headline: "Happy Graduation",
    message: "Congratulations on reaching this remarkable milestone. Best wishes for what comes next.",
    darkBg: "#17233B",
    darkBg2: "#0E1626",
    lightBg: "#FCF9F2",
    softBg: "#EFF1F6",
    accent: "#D6A84A",
    accent2: "#3B527A",
    inkDark: "#151F33",
    inkMuted: "#505B70",
    motif: "graduation-laurel",
  },
  "halloween-cards": {
    headline: "Happy Halloween",
    message: "Wishing you a wonderfully spooky night full of treats and fun.",
    darkBg: "#24192E",
    darkBg2: "#160F1D",
    lightBg: "#FBF7F0",
    softBg: "#F4EDE6",
    accent: "#E08E3B",
    accent2: "#B85C2E",
    inkDark: "#24192B",
    inkMuted: "#63556B",
    motif: "autumn-moon",
  },
  "mothers-day-cards": {
    headline: "Happy Mother's Day",
    message: "Sending love and heartfelt gratitude for all the warmth you share.",
    darkBg: "#422130",
    darkBg2: "#2B141F",
    lightBg: "#FDF9F6",
    softBg: "#F8EEF0",
    accent: "#CFA052",
    accent2: "#B86B7C",
    inkDark: "#301B24",
    inkMuted: "#70535F",
    motif: "floral-bouquet",
  },
  "new-baby-cards": {
    headline: "Welcome Little One",
    message: "Wishing your growing family gentle days and endless joyful moments.",
    darkBg: "#233B47",
    darkBg2: "#162730",
    lightBg: "#FDFBF6",
    softBg: "#F0F4F6",
    accent: "#CCA154",
    accent2: "#7D9FB0",
    inkDark: "#1D303A",
    inkMuted: "#5A6E78",
    motif: "moon-stars-cradle",
  },
  "new-year-cards": {
    headline: "Happy New Year",
    message: "Wishing you health, clarity, and joyful beginnings in the year ahead.",
    darkBg: "#141D33",
    darkBg2: "#0A101E",
    lightBg: "#FCF9F1",
    softBg: "#EFEFF5",
    accent: "#DFB254",
    accent2: "#4A5C87",
    inkDark: "#141C2E",
    inkMuted: "#525B70",
    motif: "celestial-starburst",
  },
  "sympathy-cards": {
    headline: "With Deepest Sympathy",
    message: "Holding you close in our thoughts and sending heartfelt care and comfort.",
    darkBg: "#283338",
    darkBg2: "#1A2226",
    lightBg: "#FBFBF8",
    softBg: "#F1F3F2",
    accent: "#B39B6D",
    accent2: "#6F838A",
    inkDark: "#232C30",
    inkMuted: "#5F6A6E",
    motif: "olive-peace",
  },
  "thanksgiving-cards": {
    headline: "Happy Thanksgiving",
    message: "Wishing you a warm table, grateful moments, and time with those you love.",
    darkBg: "#3D2317",
    darkBg2: "#26150D",
    lightBg: "#FCF8F0",
    softBg: "#F6EFE4",
    accent: "#D19741",
    accent2: "#A85632",
    inkDark: "#301C12",
    inkMuted: "#6E5446",
    motif: "harvest-wheat",
  },
  "thank-you-cards": {
    headline: "Thank You",
    message: "Your kindness and thoughtfulness truly mean more than words can say.",
    darkBg: "#143832",
    darkBg2: "#0B2420",
    lightBg: "#FDFBF5",
    softBg: "#EEF5F1",
    accent: "#CCA049",
    accent2: "#3B7A6C",
    inkDark: "#152E29",
    inkMuted: "#506963",
    motif: "botanical-sprig",
  },
  "thinking-of-you-cards": {
    headline: "Thinking of You",
    message: "Just a warm note to let you know you are on my mind today.",
    darkBg: "#233642",
    darkBg2: "#16232B",
    lightBg: "#FDFBF6",
    softBg: "#EFF3F6",
    accent: "#C99F52",
    accent2: "#628296",
    inkDark: "#1D2C36",
    inkMuted: "#576873",
    motif: "wildflower-stem",
  },
  "valentines-day-cards": {
    headline: "Happy Valentine's Day",
    message: "Sending all my love and appreciation to you today and always.",
    darkBg: "#4A1623",
    darkBg2: "#2E0C15",
    lightBg: "#FDF8F6",
    softBg: "#FAECEE",
    accent: "#D4A359",
    accent2: "#C2465D",
    inkDark: "#36141D",
    inkMuted: "#734A54",
    motif: "hearts-wreath",
  },
  "wedding-cards": {
    headline: "Happy Wedding Day",
    message: "Wishing you a lifetime of love, partnership, and unforgettable moments.",
    darkBg: "#1F332D",
    darkBg2: "#12211C",
    lightBg: "#FDFBF6",
    softBg: "#F4F2EC",
    accent: "#CFA452",
    accent2: "#7E9489",
    inkDark: "#1C2B26",
    inkMuted: "#5C6B65",
    motif: "wedding-rings",
  },
};

function renderMotif(motif, cx, cy, scale, strokeColor, accentColor) {
  switch (motif) {
    case "crescent-lantern":
      return `<g transform="translate(${cx},${cy}) scale(${scale})">
        <path d="M 16 -40 A 44 44 0 1 0 16 40 A 35 35 0 1 1 16 -40 Z" fill="${strokeColor}" opacity="0.95"/>
        <polygon points="24,-18 28,-7 39,-7 30,0 33,11 24,4 15,11 18,0 9,-7 20,-7" fill="${accentColor}"/>
        <circle cx="40" cy="22" r="3.5" fill="${strokeColor}" opacity="0.85"/>
        <circle cx="-46" cy="-24" r="2.8" fill="${strokeColor}" opacity="0.7"/>
        <circle cx="38" cy="-32" r="2.2" fill="${accentColor}" opacity="0.75"/>
        <path d="M -52 54 Q 0 64 52 54" fill="none" stroke="${strokeColor}" stroke-width="2" opacity="0.65"/>
      </g>`;
    case "diya-lotus":
      return `<g transform="translate(${cx},${cy}) scale(${scale})">
        <path d="M 0 -54 C 14 -32 18 -14 0 -1 C -18 -14 -14 -32 0 -54 Z" fill="${accentColor}"/>
        <path d="M 0 -38 C 7 -24 8 -14 0 -5 C -8 -14 -7 -24 0 -38 Z" fill="#FFF3C4"/>
        <path d="M -56 8 Q -28 0 0 6 Q 28 0 56 8 C 48 36 28 48 0 48 C -28 48 -48 36 -56 8 Z" fill="${strokeColor}" fill-opacity="0.16" stroke="${strokeColor}" stroke-width="2.8"/>
        <path d="M -40 16 Q 0 28 40 16" fill="none" stroke="${strokeColor}" stroke-width="1.8" opacity="0.85"/>
        <path d="M -28 48 Q 0 60 28 48" fill="none" stroke="${strokeColor}" stroke-width="2.2"/>
        <circle cx="-48" cy="-18" r="3" fill="${strokeColor}" opacity="0.8"/>
        <circle cx="48" cy="-18" r="3" fill="${strokeColor}" opacity="0.8"/>
        <circle cx="-32" cy="-36" r="2.2" fill="${accentColor}" opacity="0.75"/>
        <circle cx="32" cy="-36" r="2.2" fill="${accentColor}" opacity="0.75"/>
      </g>`;
    case "evergreen-star":
      return `<g transform="translate(${cx},${cy}) scale(${scale})">
        <polygon points="0,-54 7,-20 38,-30 14,-6 46,4 12,12 24,44 0,20 -24,44 -12,12 -46,4 -14,-6 -38,-30 -7,-20" fill="${strokeColor}" fill-opacity="0.14" stroke="${strokeColor}" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="0" cy="-2" r="8" fill="${accentColor}"/>
        <circle cx="0" cy="-2" r="3.5" fill="#FFF8E0"/>
        <path d="M -58 48 Q 0 60 58 48" fill="none" stroke="${strokeColor}" stroke-width="1.8" opacity="0.7"/>
      </g>`;
    case "hearts-wreath":
      return `<g transform="translate(${cx},${cy}) scale(${scale})">
        <circle cx="0" cy="0" r="50" fill="none" stroke="${strokeColor}" stroke-width="1.8" stroke-dasharray="3 5"/>
        <path d="M 0 -10 C 0 -30 -28 -32 -30 -10 C -32 10 -8 26 0 36 C 8 26 32 10 30 -10 C 28 -32 0 -30 0 -10 Z" fill="${accentColor}" fill-opacity="0.18" stroke="${accentColor}" stroke-width="2.8"/>
        <path d="M 0 -3 C 0 -14 -14 -15 -15 -4 C -16 6 -4 15 0 20 C 4 15 16 6 15 -4 C 14 -15 0 -14 0 -3 Z" fill="${strokeColor}" opacity="0.38"/>
      </g>`;
    case "wedding-rings":
      return `<g transform="translate(${cx},${cy}) scale(${scale})">
        <circle cx="-18" cy="4" r="29" fill="none" stroke="${strokeColor}" stroke-width="3.2"/>
        <circle cx="18" cy="4" r="29" fill="none" stroke="${strokeColor}" stroke-width="3.2"/>
        <polygon points="0,-44 7,-32 0,-20 -7,-32" fill="${accentColor}"/>
        <path d="M -56 46 Q 0 58 56 46" fill="none" stroke="${strokeColor}" stroke-width="1.8" opacity="0.75"/>
      </g>`;
    case "graduation-laurel":
      return `<g transform="translate(${cx},${cy}) scale(${scale})">
        <polygon points="0,-34 56,-10 0,14 -56,-10" fill="${strokeColor}" fill-opacity="0.15" stroke="${strokeColor}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M -32 2 L -32 26 Q 0 38 32 26 L 32 2" fill="none" stroke="${strokeColor}" stroke-width="2.4"/>
        <line x1="48" y1="-6" x2="48" y2="28" stroke="${accentColor}" stroke-width="2.6"/>
        <circle cx="48" cy="30" r="4.5" fill="${accentColor}"/>
      </g>`;
    case "celebration-burst":
      return `<g transform="translate(${cx},${cy}) scale(${scale})">
        <line x1="0" y1="-52" x2="0" y2="52" stroke="${strokeColor}" stroke-width="2.2"/>
        <line x1="-52" y1="0" x2="52" y2="0" stroke="${strokeColor}" stroke-width="2.2"/>
        <line x1="-36" y1="-36" x2="36" y2="36" stroke="${strokeColor}" stroke-width="1.8" opacity="0.85"/>
        <line x1="36" y1="-36" x2="-36" y2="36" stroke="${strokeColor}" stroke-width="1.8" opacity="0.85"/>
        <circle cx="0" cy="0" r="18" fill="${accentColor}" fill-opacity="0.16" stroke="${accentColor}" stroke-width="2.8"/>
        <circle cx="0" cy="0" r="7" fill="${strokeColor}"/>
        <circle cx="-44" cy="-18" r="3.5" fill="${accentColor}"/>
        <circle cx="44" cy="18" r="3.5" fill="${accentColor}"/>
        <circle cx="24" cy="-44" r="3" fill="${strokeColor}"/>
        <circle cx="-24" cy="44" r="3" fill="${strokeColor}"/>
      </g>`;
    case "laurel-crest":
      return `<g transform="translate(${cx},${cy}) scale(${scale})">
        <path d="M -12 44 C -48 30 -54 -16 -24 -46" fill="none" stroke="${strokeColor}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M 12 44 C 48 30 54 -16 24 -46" fill="none" stroke="${strokeColor}" stroke-width="2.6" stroke-linecap="round"/>
        <ellipse cx="-40" cy="10" rx="11" ry="4.5" transform="rotate(-32 -40 10)" fill="${strokeColor}" opacity="0.85"/>
        <ellipse cx="-40" cy="-14" rx="11" ry="4.5" transform="rotate(-10 -40 -14)" fill="${strokeColor}" opacity="0.85"/>
        <ellipse cx="40" cy="10" rx="11" ry="4.5" transform="rotate(32 40 10)" fill="${strokeColor}" opacity="0.85"/>
        <ellipse cx="40" cy="-14" rx="11" ry="4.5" transform="rotate(10 40 -14)" fill="${strokeColor}" opacity="0.85"/>
        <polygon points="0,-26 7,-8 25,-8 10,3 16,20 0,10 -16,20 -10,3 -25,-8 -7,-8" fill="${accentColor}" opacity="0.92"/>
      </g>`;
    case "moon-stars-cradle":
      return `<g transform="translate(${cx},${cy}) scale(${scale})">
        <path d="M 12 -38 A 42 42 0 1 0 12 38 A 33 33 0 1 1 12 -38 Z" fill="${strokeColor}" fill-opacity="0.22" stroke="${strokeColor}" stroke-width="2.6"/>
        <polygon points="22,-32 25,-22 35,-22 27,-16 30,-6 22,-12 14,-6 17,-16 9,-22 19,-22" fill="${accentColor}"/>
        <circle cx="40" cy="-4" r="3.5" fill="${strokeColor}"/>
        <circle cx="28" cy="22" r="2.8" fill="${accentColor}"/>
      </g>`;
    case "celestial-starburst":
      return `<g transform="translate(${cx},${cy}) scale(${scale})">
        <path d="M 0 -56 Q 6 -6 56 0 Q 6 6 0 56 Q -6 6 -56 0 Q -6 -6 0 -56 Z" fill="${strokeColor}" fill-opacity="0.16" stroke="${strokeColor}" stroke-width="2.6"/>
        <path d="M 0 -30 Q 3 -3 30 0 Q 3 3 0 30 Q -3 3 -30 0 Q -3 -3 0 -30 Z" fill="${accentColor}" opacity="0.4"/>
        <circle cx="0" cy="0" r="6" fill="${strokeColor}"/>
        <circle cx="-38" cy="-34" r="3.5" fill="${strokeColor}"/>
        <circle cx="38" cy="34" r="3.5" fill="${strokeColor}"/>
      </g>`;
    case "harvest-wheat":
      return `<g transform="translate(${cx},${cy}) scale(${scale})">
        <path d="M 0 50 L 0 -48" stroke="${strokeColor}" stroke-width="2.4" stroke-linecap="round"/>
        <ellipse cx="-15" cy="-26" rx="13" ry="5.5" transform="rotate(-38 -15 -26)" fill="${accentColor}" opacity="0.3" stroke="${strokeColor}" stroke-width="2"/>
        <ellipse cx="15" cy="-26" rx="13" ry="5.5" transform="rotate(38 15 -26)" fill="${accentColor}" opacity="0.3" stroke="${strokeColor}" stroke-width="2"/>
        <ellipse cx="-17" cy="-4" rx="14" ry="6" transform="rotate(-38 -17 -4)" fill="${accentColor}" opacity="0.4" stroke="${strokeColor}" stroke-width="2"/>
        <ellipse cx="17" cy="-4" rx="14" ry="6" transform="rotate(38 17 -4)" fill="${accentColor}" opacity="0.4" stroke="${strokeColor}" stroke-width="2"/>
        <ellipse cx="-16" cy="18" rx="13" ry="5.5" transform="rotate(-38 -16 18)" fill="none" stroke="${strokeColor}" stroke-width="2"/>
        <ellipse cx="16" cy="18" rx="13" ry="5.5" transform="rotate(38 16 18)" fill="none" stroke="${strokeColor}" stroke-width="2"/>
      </g>`;
    case "autumn-moon":
      return `<g transform="translate(${cx},${cy}) scale(${scale})">
        <circle cx="0" cy="0" r="42" fill="${strokeColor}" fill-opacity="0.14" stroke="${strokeColor}" stroke-width="2.8"/>
        <path d="M -28 8 Q -12 -14 0 0 Q 12 -14 28 8" fill="none" stroke="${accentColor}" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="-18" cy="-22" r="3.5" fill="${accentColor}"/>
        <circle cx="24" cy="-16" r="3" fill="${strokeColor}"/>
        <circle cx="14" cy="24" r="3" fill="${strokeColor}"/>
      </g>`;
    case "heritage-compass":
      return `<g transform="translate(${cx},${cy}) scale(${scale})">
        <circle cx="0" cy="0" r="46" fill="none" stroke="${strokeColor}" stroke-width="2.2"/>
        <circle cx="0" cy="0" r="38" fill="none" stroke="${strokeColor}" stroke-width="1.2" opacity="0.6"/>
        <polygon points="0,-44 10,-10 44,0 10,10 0,44 -10,10 -44,0 -10,-10" fill="${accentColor}" fill-opacity="0.2" stroke="${accentColor}" stroke-width="2.4"/>
        <circle cx="0" cy="0" r="6" fill="${strokeColor}"/>
      </g>`;
    case "rising-sun-olive":
      return `<g transform="translate(${cx},${cy}) scale(${scale})">
        <path d="M -38 20 A 38 38 0 0 1 38 20" fill="${accentColor}" fill-opacity="0.2" stroke="${strokeColor}" stroke-width="2.8"/>
        <line x1="-56" y1="20" x2="56" y2="20" stroke="${strokeColor}" stroke-width="2.2"/>
        <line x1="0" y1="-46" x2="0" y2="-26" stroke="${accentColor}" stroke-width="2.4"/>
        <line x1="-34" y1="-28" x2="-22" y2="-14" stroke="${accentColor}" stroke-width="2.4"/>
        <line x1="34" y1="-28" x2="22" y2="-14" stroke="${accentColor}" stroke-width="2.4"/>
        <line x1="-50" y1="-2" x2="-34" y2="5" stroke="${accentColor}" stroke-width="2.4"/>
        <line x1="50" y1="-2" x2="34" y2="5" stroke="${accentColor}" stroke-width="2.4"/>
      </g>`;
    case "floral-bouquet":
    case "spring-blossom":
      return `<g transform="translate(${cx},${cy}) scale(${scale})">
        <circle cx="0" cy="-6" r="11" fill="${accentColor}" opacity="0.45" stroke="${strokeColor}" stroke-width="2.2"/>
        <circle cx="0" cy="-26" r="12" fill="${strokeColor}" fill-opacity="0.14" stroke="${strokeColor}" stroke-width="2"/>
        <circle cx="19" cy="-12" r="12" fill="${strokeColor}" fill-opacity="0.14" stroke="${strokeColor}" stroke-width="2"/>
        <circle cx="12" cy="10" r="12" fill="${strokeColor}" fill-opacity="0.14" stroke="${strokeColor}" stroke-width="2"/>
        <circle cx="-12" cy="10" r="12" fill="${strokeColor}" fill-opacity="0.14" stroke="${strokeColor}" stroke-width="2"/>
        <circle cx="-19" cy="-12" r="12" fill="${strokeColor}" fill-opacity="0.14" stroke="${strokeColor}" stroke-width="2"/>
        <path d="M 0 20 L 0 52" stroke="${strokeColor}" stroke-width="2.2"/>
        <ellipse cx="-16" cy="36" rx="12" ry="5" transform="rotate(-28 -16 36)" fill="${accentColor}" fill-opacity="0.25" stroke="${strokeColor}" stroke-width="1.8"/>
        <ellipse cx="16" cy="36" rx="12" ry="5" transform="rotate(28 16 36)" fill="${accentColor}" fill-opacity="0.25" stroke="${strokeColor}" stroke-width="1.8"/>
      </g>`;
    default:
      return `<g transform="translate(${cx},${cy}) scale(${scale})">
        <path d="M -2 50 Q 4 0 -4 -48" fill="none" stroke="${strokeColor}" stroke-width="2.4" stroke-linecap="round"/>
        <ellipse cx="-19" cy="-20" rx="16" ry="6.5" transform="rotate(-28 -19 -20)" fill="${accentColor}" opacity="0.3" stroke="${strokeColor}" stroke-width="2"/>
        <ellipse cx="17" cy="-6" rx="16" ry="6.5" transform="rotate(26 17 -6)" fill="${strokeColor}" fill-opacity="0.12" stroke="${strokeColor}" stroke-width="2"/>
        <ellipse cx="-17" cy="13" rx="15" ry="6" transform="rotate(-24 -17 13)" fill="${strokeColor}" fill-opacity="0.12" stroke="${strokeColor}" stroke-width="2"/>
        <ellipse cx="16" cy="26" rx="14" ry="5.5" transform="rotate(24 16 26)" fill="${accentColor}" opacity="0.3" stroke="${strokeColor}" stroke-width="2"/>
        <circle cx="-4" cy="-50" r="4.5" fill="${accentColor}"/>
      </g>`;
  }
}

function cornerFlourish(x, y, flipX, flipY, color) {
  return `<g transform="translate(${x},${y}) scale(${flipX},${flipY})" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round">
    <path d="M 0 0 L 76 0 M 0 0 L 0 76" opacity="0.9"/>
    <path d="M 12 12 L 54 12 M 12 12 L 12 54" stroke-width="1.4" opacity="0.6"/>
    <path d="M 0 36 C 20 36 36 20 36 0" stroke-width="1.7" opacity="0.78"/>
    <path d="M 0 58 C 28 58 58 28 58 0" stroke-width="1" opacity="0.35"/>
    <circle cx="12" cy="12" r="3" fill="${color}" stroke="none"/>
    <circle cx="76" cy="0" r="2.2" fill="${color}" stroke="none"/>
    <circle cx="0" cy="76" r="2.2" fill="${color}" stroke="none"/>
  </g>`;
}

function botanicalCorner(x, y, flipX, flipY, color, accent) {
  return `<g transform="translate(${x},${y}) scale(${flipX},${flipY})" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round">
    <path d="M 0 0 Q 52 8 106 58" opacity="0.82"/>
    <path d="M 0 0 Q 10 56 58 112" opacity="0.72"/>
    <path d="M 0 0 Q 34 26 70 70" stroke-width="1.4" opacity="0.5"/>
    <ellipse cx="38" cy="12" rx="16" ry="6" transform="rotate(-14 38 12)" fill="${accent}" fill-opacity="0.28"/>
    <ellipse cx="68" cy="28" rx="15" ry="5.8" transform="rotate(24 68 28)" fill="${color}" fill-opacity="0.16"/>
    <ellipse cx="92" cy="48" rx="12" ry="4.8" transform="rotate(38 92 48)" fill="${accent}" fill-opacity="0.24"/>
    <ellipse cx="14" cy="42" rx="16" ry="6" transform="rotate(74 14 42)" fill="${accent}" fill-opacity="0.28"/>
    <ellipse cx="32" cy="74" rx="15" ry="5.5" transform="rotate(56 32 74)" fill="${color}" fill-opacity="0.16"/>
    <ellipse cx="50" cy="100" rx="11" ry="4.5" transform="rotate(42 50 100)" fill="${accent}" fill-opacity="0.24"/>
    <circle cx="108" cy="60" r="3.5" fill="${accent}" stroke="none"/>
    <circle cx="60" cy="114" r="3" fill="${color}" stroke="none"/>
    <circle cx="72" cy="72" r="2.5" fill="${accent}" stroke="none"/>
  </g>`;
}

function subtleGeometricBackdrop(color) {
  return `<pattern id="geoPattern" width="60" height="60" patternUnits="userSpaceOnUse">
    <path d="M 30 0 L 60 30 L 30 60 L 0 30 Z" fill="none" stroke="${color}" stroke-width="0.8" opacity="0.06"/>
    <circle cx="30" cy="30" r="2" fill="${color}" opacity="0.07"/>
  </pattern>`;
}

function placeholderInnerArt(x, y, w, h, strokeColor, fillColor) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fillColor}" />
    <g opacity="0.28" stroke="${strokeColor}" fill="none" stroke-width="2">
      <rect x="${cx - 38}" y="${cy - 28}" width="76" height="56" rx="10"/>
      <circle cx="${cx}" cy="${cy + 2}" r="14"/>
      <path d="M ${cx - 16} ${cy - 28} L ${cx - 10} ${cy - 37} L ${cx + 10} ${cy - 37} L ${cx + 16} ${cy - 28}"/>
      <circle cx="${cx + 22}" cy="${cy - 14}" r="3" fill="${strokeColor}"/>
    </g>
  `;
}

function buildWindowPath(photoWindow) {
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
  if (photoWindow.shape === "oval") {
    return `<ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" />`;
  }
  const rx = Math.min(w, h) * ((photoWindow.radius ?? 4) / 100);
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" />`;
}

/**
 * Generates the 5 distinct studio card styles for an occasion.
 */
function createCardSvg(styleIndex, theme, photoWindow) {
  const W = CARD_WIDTH;
  const H = CARD_HEIGHT;
  const commonDefs = `
    <linearGradient id="darkGrad" x1="0" y1="0" x2="0.8" y2="1">
      <stop offset="0%" stop-color="${theme.darkBg}"/>
      <stop offset="100%" stop-color="${theme.darkBg2}"/>
    </linearGradient>
    <linearGradient id="goldFoil" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F2D794"/>
      <stop offset="48%" stop-color="${theme.accent}"/>
      <stop offset="100%" stop-color="#A67C32"/>
    </linearGradient>
    <radialGradient id="softGlow" cx="50%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="paperVignette" cx="50%" cy="45%" r="70%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="${theme.accent}" stop-opacity="0.1"/>
    </radialGradient>
    ${subtleGeometricBackdrop(theme.accent)}
  `;

  // Style 1: Botanical Arch Keepsake (Deep rich stationery + exact Arch photo window)
  if (styleIndex === 1) {
    const x = (photoWindow.x / 100) * W;
    const y = (photoWindow.y / 100) * H;
    const w = (photoWindow.width / 100) * W;
    const h = (photoWindow.height / 100) * H;
    const r = w / 2;
    const outerPad = 14;
    const innerArch = `M ${x} ${y + h} L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} L ${x + w} ${y + h} Z`;
    const outerArch = `M ${x - outerPad} ${y + h + outerPad} L ${x - outerPad} ${y + r} A ${r + outerPad} ${r + outerPad} 0 0 1 ${x + w + outerPad} ${y + r} L ${x + w + outerPad} ${y + h + outerPad} Z`;

    return {
      defs: commonDefs,
      content: `
        <rect width="${W}" height="${H}" fill="url(#darkGrad)"/>
        <rect width="${W}" height="${H}" fill="url(#geoPattern)"/>
        <rect width="${W}" height="${H}" fill="url(#softGlow)"/>
        <rect x="34" y="34" width="${W - 68}" height="${H - 68}" rx="12" fill="none" stroke="url(#goldFoil)" stroke-width="2.2" opacity="0.78"/>
        <rect x="46" y="46" width="${W - 92}" height="${H - 92}" rx="8" fill="none" stroke="url(#goldFoil)" stroke-width="1" opacity="0.4"/>
        ${botanicalCorner(58, 58, 1, 1, theme.accent, theme.accent2)}
        ${botanicalCorner(W - 58, 58, -1, 1, theme.accent, theme.accent2)}
        ${botanicalCorner(58, H - 58, 1, -1, theme.accent, theme.accent2)}
        ${botanicalCorner(W - 58, H - 58, -1, -1, theme.accent, theme.accent2)}
        <g clip-path="url(#winClip)">
          ${placeholderInnerArt(x, y, w, h, theme.accent, "#ECE8DF")}
        </g>
        <path d="${outerArch}" fill="none" stroke="url(#goldFoil)" stroke-width="1.8" opacity="0.58"/>
        <path d="${innerArch}" fill="none" stroke="url(#goldFoil)" stroke-width="6"/>
        <line x1="${W / 2 - 90}" y1="${y + h + 38}" x2="${W / 2 + 90}" y2="${y + h + 38}" stroke="url(#goldFoil)" stroke-width="1.5" opacity="0.7"/>
        <polygon points="${W / 2},${y + h + 32} ${W / 2 + 6},${y + h + 38} ${W / 2},${y + h + 44} ${W / 2 - 6},${y + h + 38}" fill="${theme.accent}"/>
      `,
      clipShape: buildWindowPath(photoWindow),
    };
  }

  // Style 2: Golden Medallion Portrait (Warm ivory cotton paper + exact Circle photo window)
  if (styleIndex === 2) {
    const x = (photoWindow.x / 100) * W;
    const y = (photoWindow.y / 100) * H;
    const w = (photoWindow.width / 100) * W;
    const h = (photoWindow.height / 100) * H;
    const cx = x + w / 2;
    const cy = y + h / 2;
    const r = Math.min(w, h) / 2;

    return {
      defs: commonDefs,
      content: `
        <rect width="${W}" height="${H}" fill="${theme.lightBg}"/>
        <rect width="${W}" height="${H}" fill="url(#paperVignette)"/>
        <rect x="36" y="36" width="${W - 72}" height="${H - 72}" rx="6" fill="none" stroke="${theme.accent}" stroke-width="2.4" opacity="0.82"/>
        <rect x="50" y="50" width="${W - 100}" height="${H - 100}" rx="3" fill="none" stroke="${theme.inkDark}" stroke-width="0.9" opacity="0.2"/>
        ${cornerFlourish(54, 54, 1, 1, theme.accent)}
        ${cornerFlourish(W - 54, 54, -1, 1, theme.accent)}
        ${cornerFlourish(54, H - 54, 1, -1, theme.accent)}
        ${cornerFlourish(W - 54, H - 54, -1, -1, theme.accent)}
        <circle cx="${cx}" cy="${cy}" r="${r + 24}" fill="none" stroke="${theme.accent}" stroke-width="1.5" stroke-dasharray="4 7" opacity="0.7"/>
        <circle cx="${cx}" cy="${cy}" r="${r + 12}" fill="none" stroke="${theme.accent}" stroke-width="1.8" opacity="0.52"/>
        <g clip-path="url(#winClip)">
          ${placeholderInnerArt(x, y, w, h, theme.inkMuted, "#ECE8DF")}
        </g>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="url(#goldFoil)" stroke-width="6.5"/>
        <line x1="${W / 2 - 105}" y1="${cy + r + 42}" x2="${W / 2 + 105}" y2="${cy + r + 42}" stroke="${theme.accent}" stroke-width="1.5" opacity="0.75"/>
        <circle cx="${W / 2}" cy="${cy + r + 42}" r="4.5" fill="${theme.accent}"/>
      `,
      clipShape: buildWindowPath(photoWindow),
    };
  }

  // Style 3: Modern Gallery Mat (Contemporary minimalist museum-mat card + Rounded-Rect photo window)
  if (styleIndex === 3) {
    const x = (photoWindow.x / 100) * W;
    const y = (photoWindow.y / 100) * H;
    const w = (photoWindow.width / 100) * W;
    const h = (photoWindow.height / 100) * H;
    const rx = Math.min(w, h) * ((photoWindow.radius ?? 5) / 100);

    return {
      defs: commonDefs,
      content: `
        <rect width="${W}" height="${H}" fill="${theme.softBg}"/>
        <rect x="44" y="44" width="${W - 88}" height="${H - 88}" rx="20" fill="#FFFFFF" stroke="${theme.accent}" stroke-opacity="0.34" stroke-width="1.8"/>
        <rect x="62" y="62" width="${W - 124}" height="${H - 124}" rx="14" fill="none" stroke="${theme.accent}" stroke-opacity="0.22" stroke-width="1"/>
        ${botanicalCorner(70, 70, 0.88, 0.88, theme.accent2, theme.accent)}
        ${botanicalCorner(W - 70, 70, -0.88, 0.88, theme.accent2, theme.accent)}
        ${botanicalCorner(70, H - 70, 0.72, -0.72, theme.accent2, theme.accent)}
        ${botanicalCorner(W - 70, H - 70, -0.72, -0.72, theme.accent2, theme.accent)}
        <g clip-path="url(#winClip)">
          ${placeholderInnerArt(x, y, w, h, theme.inkMuted, "#EFECE6")}
        </g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="${theme.accent}" stroke-width="4" opacity="0.9"/>
        <rect x="${x - 10}" y="${y - 10}" width="${w + 20}" height="${h + 20}" rx="${rx + 6}" fill="none" stroke="${theme.inkDark}" stroke-width="1" opacity="0.14"/>
        <line x1="${W / 2 - 64}" y1="${y + h + 38}" x2="${W / 2 + 64}" y2="${y + h + 38}" stroke="${theme.accent2}" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/>
      `,
      clipShape: buildWindowPath(photoWindow),
    };
  }

  // Style 4: Heritage Foil Border (Deep formal occasion card + Classic Framed Portrait window)
  if (styleIndex === 4) {
    const x = (photoWindow.x / 100) * W;
    const y = (photoWindow.y / 100) * H;
    const w = (photoWindow.width / 100) * W;
    const h = (photoWindow.height / 100) * H;
    const rx = Math.min(w, h) * ((photoWindow.radius ?? 2) / 100);

    return {
      defs: commonDefs,
      content: `
        <rect width="${W}" height="${H}" fill="url(#darkGrad)"/>
        <rect width="${W}" height="${H}" fill="url(#geoPattern)"/>
        <rect width="${W}" height="${H}" fill="url(#softGlow)"/>
        <rect x="30" y="30" width="${W - 60}" height="${H - 60}" fill="none" stroke="url(#goldFoil)" stroke-width="2.6" opacity="0.86"/>
        <rect x="44" y="44" width="${W - 88}" height="${H - 88}" fill="none" stroke="url(#goldFoil)" stroke-width="1" opacity="0.42"/>
        ${cornerFlourish(54, 54, 1.15, 1.15, theme.accent)}
        ${cornerFlourish(W - 54, 54, -1.15, 1.15, theme.accent)}
        ${cornerFlourish(54, H - 54, 1.15, -1.15, theme.accent)}
        ${cornerFlourish(W - 54, H - 54, -1.15, -1.15, theme.accent)}
        <rect x="${x - 16}" y="${y - 16}" width="${w + 32}" height="${h + 32}" rx="${rx + 4}" fill="none" stroke="url(#goldFoil)" stroke-width="1.6" opacity="0.54"/>
        <g clip-path="url(#winClip)">
          ${placeholderInnerArt(x, y, w, h, theme.accent, "#E8E5DC")}
        </g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="url(#goldFoil)" stroke-width="6.5"/>
        <circle cx="${x}" cy="${y}" r="5.5" fill="${theme.accent}"/>
        <circle cx="${x + w}" cy="${y}" r="5.5" fill="${theme.accent}"/>
        <circle cx="${x}" cy="${y + h}" r="5.5" fill="${theme.accent}"/>
        <circle cx="${x + w}" cy="${y + h}" r="5.5" fill="${theme.accent}"/>
        <line x1="${W / 2 - 90}" y1="${y + h + 42}" x2="${W / 2 + 90}" y2="${y + h + 42}" stroke="url(#goldFoil)" stroke-width="1.5" opacity="0.7"/>
      `,
      clipShape: buildWindowPath(photoWindow),
    };
  }

  // Style 5: Signature Illustrated Keepsake (Pure typographic & illustrated card — NO photo needed)
  return {
    defs: commonDefs,
    content: `
      <rect width="${W}" height="${H}" fill="${theme.lightBg}"/>
      <rect width="${W}" height="${H}" fill="url(#paperVignette)"/>
      <rect x="38" y="38" width="${W - 76}" height="${H - 76}" rx="16" fill="none" stroke="url(#goldFoil)" stroke-width="2.8" opacity="0.85"/>
      <rect x="56" y="56" width="${W - 112}" height="${H - 112}" rx="10" fill="none" stroke="${theme.inkDark}" stroke-width="1" opacity="0.16"/>
      ${botanicalCorner(74, 74, 1.15, 1.15, theme.accent, theme.accent2)}
      ${botanicalCorner(W - 74, 74, -1.15, 1.15, theme.accent, theme.accent2)}
      ${botanicalCorner(74, H - 74, 1.15, -1.15, theme.accent, theme.accent2)}
      ${botanicalCorner(W - 74, H - 74, -1.15, -1.15, theme.accent, theme.accent2)}
      <circle cx="${W / 2}" cy="315" r="145" fill="${theme.softBg}" stroke="${theme.accent}" stroke-width="1.6" stroke-opacity="0.55"/>
      <circle cx="${W / 2}" cy="315" r="128" fill="none" stroke="${theme.accent}" stroke-width="1" stroke-dasharray="3 6" opacity="0.65"/>
      ${renderMotif(theme.motif, W / 2, 315, 1.75, theme.accent, theme.accent2)}
      <line x1="${W / 2 - 110}" y1="505" x2="${W / 2 + 110}" y2="505" stroke="${theme.accent}" stroke-width="1.6" opacity="0.72"/>
      <polygon points="${W / 2},499 ${W / 2 + 6},505 ${W / 2},511 ${W / 2 - 6},505" fill="${theme.accent}"/>
      <line x1="${W / 2 - 70}" y1="1010" x2="${W / 2 + 70}" y2="1010" stroke="${theme.accent}" stroke-width="1.4" opacity="0.6"/>
    `,
    clipShape: null,
  };
}

const STYLE_DEFS = [
  {
    index: 1,
    slug: "ornate-floral-frame",
    label: "Botanical Arch Frame",
    photoWindow: { x: 18, y: 15, width: 64, height: 52, shape: "arch" },
    photoLegacy: { x: 50, y: 41, width: 64, height: 52, shape: "oval" },
    isDark: true,
    texts: (theme) => [
      { key: "title", default: theme.headline, x: 50, y: 5.5, font: "Playfair Display", size: 52, color: "#FFF8EA", align: "center" },
      { key: "name", default: "Recipient Name", x: 50, y: 73, font: "Playfair Display", size: 42, color: "#F2D488", align: "center" },
      { key: "message", default: theme.message, x: 50, y: 81.5, font: "Inter", size: 24, color: "#F5F2EA", align: "center" },
      { key: "date", default: "", x: 50, y: 91.5, font: "Inter", size: 19, color: "#E6CFA0", align: "center" },
    ],
  },
  {
    index: 2,
    slug: "gold-portrait-frame",
    label: "Golden Medallion Frame",
    // width 60% of 900 = 540px, height 45% of 1200 = 540px => exact mathematical circle
    photoWindow: { x: 20, y: 18, width: 60, height: 45, shape: "circle" },
    photoLegacy: { x: 50, y: 40.5, width: 60, height: 45, shape: "circle" },
    isDark: false,
    texts: (theme) => [
      { key: "title", default: theme.headline, x: 50, y: 6.5, font: "Playfair Display", size: 52, color: theme.inkDark, align: "center" },
      { key: "name", default: "Recipient Name", x: 50, y: 70, font: "Playfair Display", size: 42, color: theme.accent2, align: "center" },
      { key: "message", default: theme.message, x: 50, y: 79, font: "Inter", size: 24, color: theme.inkMuted, align: "center" },
      { key: "date", default: "", x: 50, y: 89.5, font: "Inter", size: 19, color: theme.inkMuted, align: "center" },
    ],
  },
  {
    index: 3,
    slug: "botanical-photo",
    label: "Modern Gallery Mat",
    photoWindow: { x: 15, y: 18, width: 70, height: 48, radius: 5, shape: "rounded-rect" },
    photoLegacy: { x: 50, y: 42, width: 70, height: 48, shape: "rounded" },
    isDark: false,
    texts: (theme) => [
      { key: "title", default: theme.headline, x: 50, y: 7.5, font: "Playfair Display", size: 48, color: theme.inkDark, align: "center" },
      { key: "name", default: "Recipient Name", x: 50, y: 72.5, font: "Playfair Display", size: 40, color: theme.inkDark, align: "center" },
      { key: "message", default: theme.message, x: 50, y: 80.5, font: "Inter", size: 23, color: theme.inkMuted, align: "center" },
      { key: "date", default: "", x: 50, y: 89.5, font: "Inter", size: 18, color: theme.inkMuted, align: "center" },
    ],
  },
  {
    index: 4,
    slug: "classic-photo-border",
    label: "Heritage Foil Border",
    photoWindow: { x: 17, y: 17, width: 66, height: 49, radius: 2, shape: "rounded-rect" },
    photoLegacy: { x: 50, y: 41.5, width: 66, height: 49, shape: "rounded" },
    isDark: true,
    texts: (theme) => [
      { key: "title", default: theme.headline, x: 50, y: 6.5, font: "Playfair Display", size: 50, color: "#FFF8EA", align: "center" },
      { key: "name", default: "Recipient Name", x: 50, y: 73, font: "Playfair Display", size: 42, color: "#F2D488", align: "center" },
      { key: "message", default: theme.message, x: 50, y: 81.5, font: "Inter", size: 24, color: "#F2EFE9", align: "center" },
      { key: "date", default: "", x: 50, y: 91, font: "Inter", size: 19, color: "#DFC896", align: "center" },
    ],
  },
  {
    index: 5,
    slug: "celebration-portrait",
    label: "Illustrated Keepsake",
    photoWindow: null,
    photoLegacy: { x: 50, y: 45, width: 60, height: 44, shape: "oval" },
    isDark: false,
    texts: (theme) => [
      { key: "title", default: theme.headline, x: 50, y: 46, font: "Playfair Display", size: 58, color: theme.inkDark, align: "center" },
      { key: "name", default: "Recipient Name", x: 50, y: 57, font: "Playfair Display", size: 42, color: theme.accent2, align: "center" },
      { key: "message", default: theme.message, x: 50, y: 67.5, font: "Inter", size: 26, color: theme.inkMuted, align: "center" },
      { key: "date", default: "", x: 50, y: 80.5, font: "Inter", size: 20, color: theme.inkMuted, align: "center" },
    ],
  },
];

async function generateOgImage() {
  const ogSvg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FAF8F3"/>
          <stop offset="100%" stop-color="#E8F2ED"/>
        </linearGradient>
        <linearGradient id="tealCard" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stop-color="#123833"/>
          <stop offset="100%" stop-color="#0A231F"/>
        </linearGradient>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#F2D794"/>
          <stop offset="100%" stop-color="#B88B36"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#bg)"/>
      <circle cx="1050" cy="80" r="240" fill="#C9A227" opacity="0.11"/>
      <circle cx="110" cy="590" r="220" fill="#0F6B62" opacity="0.08"/>
      <g transform="translate(825, 88) rotate(5)">
        <rect width="270" height="365" rx="18" fill="#FFFFFF" stroke="#DCD9D0" stroke-width="2"/>
        <rect x="20" y="20" width="230" height="325" rx="10" fill="#FCF9F2" stroke="#D4A853" stroke-width="1.5"/>
        <circle cx="135" cy="148" r="68" fill="#ECE8DF" stroke="url(#gold)" stroke-width="4.5"/>
        <text x="135" y="264" text-anchor="middle" fill="#162420" font-family="Georgia,serif" font-size="22" font-weight="700">Happy Wedding</text>
        <text x="135" y="294" text-anchor="middle" fill="#60706B" font-family="Arial,sans-serif" font-size="13">Wishing you a lifetime of joy</text>
      </g>
      <g transform="translate(690, 128) rotate(-5)">
        <rect width="275" height="372" rx="18" fill="url(#tealCard)"/>
        <rect x="16" y="16" width="243" height="340" rx="12" fill="none" stroke="url(#gold)" stroke-width="2"/>
        <path d="M 60 238 L 60 144 A 78 78 0 0 1 215 144 L 215 238 Z" fill="#EFECE4" stroke="url(#gold)" stroke-width="4.5"/>
        <text x="138" y="286" text-anchor="middle" fill="#F2D488" font-family="Georgia,serif" font-size="24" font-weight="700">Happy Birthday</text>
        <text x="138" y="316" text-anchor="middle" fill="#F4F2EB" font-family="Arial,sans-serif" font-size="13">Personalised in 30 seconds</text>
      </g>
      <rect x="78" y="108" width="218" height="36" rx="18" fill="#E8F3EF"/>
      <text x="187" y="131" text-anchor="middle" fill="#0A4E47" font-family="Arial,sans-serif" font-size="14" font-weight="700" letter-spacing="1">100% FREE · NO WATERMARK</text>
      <text x="78" y="226" fill="#162420" font-family="Georgia,serif" font-size="68" font-weight="700">Make a Personal</text>
      <text x="78" y="302" fill="#0F6B62" font-family="Georgia,serif" font-size="68" font-weight="700">Greeting Card</text>
      <text x="78" y="366" fill="#4C5D58" font-family="Arial,sans-serif" font-size="26">105+ crisp designs across 21 occasions.</text>
      <text x="78" y="404" fill="#4C5D58" font-family="Arial,sans-serif" font-size="26">Add your photo &amp; words — download in HD.</text>
      <rect x="78" y="466" width="236" height="58" rx="12" fill="#0F6B62"/>
      <text x="196" y="502" text-anchor="middle" fill="#FFFFFF" font-family="Arial,sans-serif" font-size="20" font-weight="700">QuickCard</text>
    </svg>
  `);
  await sharp(ogSvg).png({ compressionLevel: 9 }).toFile(path.join(ROOT, "public", "og-image.png"));
  console.log("Generated public/og-image.png (1200x630)");
}

async function generateCardAsset(style, theme, categorySlug, occasionEvent, templateId) {
  const { defs, content, clipShape } = createCardSvg(style.index, theme, style.photoWindow);
  const fullSvg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${CARD_WIDTH}" height="${CARD_HEIGHT}" viewBox="0 0 ${CARD_WIDTH} ${CARD_HEIGHT}">
      <defs>
        ${defs}
        ${clipShape ? `<clipPath id="winClip">${clipShape}</clipPath>` : ""}
      </defs>
      ${content}
    </svg>
  `);

  const publicDir = path.join(ROOT, "public", "templates", categorySlug);
  await mkdir(publicDir, { recursive: true });
  const webpPath = path.join(publicDir, `${templateId}.webp`);
  const overlayPath = path.join(publicDir, `${templateId}-overlay.png`);

  // 1. Render crisp WebP background for gallery cards & social preview
  await sharp(fullSvg)
    .webp({ quality: 86, effort: 5 })
    .toFile(webpPath);

  // 2. Render exact-pixel transparent overlay PNG for editor & HD export
  if (style.photoWindow) {
    const maskSvg = Buffer.from(`
      <svg xmlns="http://www.w3.org/2000/svg" width="${CARD_WIDTH}" height="${CARD_HEIGHT}" viewBox="0 0 ${CARD_WIDTH} ${CARD_HEIGHT}">
        <rect width="${CARD_WIDTH}" height="${CARD_HEIGHT}" fill="white"/>
        <g fill="black">${clipShape}</g>
      </svg>
    `);

    const [alphaBuf, { data: srcBuf, info }] = await Promise.all([
      sharp(maskSvg).resize(CARD_WIDTH, CARD_HEIGHT, { fit: "fill" }).extractChannel(0).raw().toBuffer(),
      sharp(fullSvg).removeAlpha().raw().toBuffer({ resolveWithObject: true }),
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
      .png({ compressionLevel: 9, palette: false })
      .toFile(overlayPath);
  } else {
    // Non-photo cards use the solid full artwork as overlay too
    await sharp(fullSvg).png({ compressionLevel: 9 }).toFile(overlayPath);
  }

  // 3. Write clean JSON definition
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
    alt: `${occasionEvent} ${style.label.toLowerCase()} greeting card template${style.photoWindow ? " with custom photo frame" : " with botanical illustration"}`,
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

  let count = 0;
  for (const category of categories) {
    const theme = OCCASION_THEMES[category.slug];
    if (!theme) {
      throw new Error(`Missing theme definition for category: ${category.slug}`);
    }
    const occasionSlug = category.slug.replace(/-cards$/, "");
    await Promise.all(
      STYLE_DEFS.map((style) => {
        const templateId = `${occasionSlug}-${style.slug}-${String(style.index).padStart(2, "0")}`;
        count += 1;
        return generateCardAsset(style, theme, category.slug, category.event, templateId);
      }),
    );
  }

  await generateOgImage();
  console.log(`Successfully generated ${count} studio-grade card templates (WebP + exact alpha overlays + JSON).`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
