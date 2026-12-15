/**
 * Ad banner templates for the ad-banner-maker category.
 *
 * Same pipeline as generate-card-templates.mjs: procedural SVG artwork
 * rendered to WebP with sharp, editable text layered on top by the editor
 * (title = headline, name = offer/brand line, message = subcopy,
 * date = call-to-action / contact line). No stock imagery.
 *
 * Idempotent: re-running replaces this category's catalog entries and
 * background files, leaving every other category untouched.
 *
 * Usage: node scripts/generate-ad-templates.mjs
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const CATEGORY = "ad-banner-maker";
const OUT_DIR = path.join(ROOT, "public", "templates", CATEGORY);

/* ---------- small SVG helpers ---------- */

function dots(w, h, color, gap, r, opacity) {
  let out = "";
  for (let y = gap / 2; y < h; y += gap)
    for (let x = gap / 2; x < w; x += gap)
      out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${opacity}"/>`;
  return out;
}

function starburst(cx, cy, rOuter, rInner, points, fill, opacity = 1) {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? rOuter : rInner;
    pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(" ")}" fill="${fill}" opacity="${opacity}"/>`;
}

function confetti(w, h, colors, n, seed) {
  let s = seed;
  const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  let out = "";
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = rnd() * h, r = 4 + rnd() * 9;
    const c = colors[i % colors.length];
    out += rnd() > 0.5
      ? `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(0)}" fill="${c}" opacity="0.55"/>`
      : `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${(r * 1.8).toFixed(0)}" height="${(r * 0.7).toFixed(0)}" rx="3" fill="${c}" opacity="0.55" transform="rotate(${(rnd() * 70 - 35).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`;
  }
  return out;
}

function wave(w, y, amp, fill, opacity) {
  return `<path d="M0 ${y} C ${w * 0.25} ${y - amp}, ${w * 0.4} ${y + amp}, ${w * 0.6} ${y} S ${w * 0.9} ${y - amp}, ${w} ${y} L${w} 10000 L0 10000 Z" fill="${fill}" opacity="${opacity}"/>`;
}

function crescent(cx, cy, r, fill) {
  return `<path d="M ${cx + r * 0.72} ${cy - r * 0.72} A ${r} ${r} 0 1 0 ${cx + r * 0.72} ${cy + r * 0.72} A ${r * 0.82} ${r * 0.82} 0 1 1 ${cx + r * 0.72} ${cy - r * 0.72} Z" fill="${fill}"/>`;
}

function tree(cx, baseY, h, fill, trunk = "#6b4226") {
  const w = h * 0.62;
  return `<rect x="${cx - h * 0.045}" y="${baseY - h * 0.14}" width="${h * 0.09}" height="${h * 0.14}" fill="${trunk}"/>
  <polygon points="${cx},${baseY - h} ${cx - w / 2},${baseY - h * 0.42} ${cx + w / 2},${baseY - h * 0.42}" fill="${fill}"/>
  <polygon points="${cx},${baseY - h * 0.82} ${cx - w * 0.62},${baseY - h * 0.2} ${cx + w * 0.62},${baseY - h * 0.2}" fill="${fill}" opacity="0.92"/>
  <polygon points="${cx},${baseY - h * 0.58} ${cx - w * 0.74},${baseY - h * 0.06} ${cx + w * 0.74},${baseY - h * 0.06}" fill="${fill}" opacity="0.85"/>`;
}

function giftBox(x, y, s, body, ribbon) {
  return `<rect x="${x}" y="${y}" width="${s}" height="${s * 0.82}" rx="${s * 0.06}" fill="${body}"/>
  <rect x="${x - s * 0.05}" y="${y - s * 0.18}" width="${s * 1.1}" height="${s * 0.2}" rx="${s * 0.05}" fill="${body}"/>
  <rect x="${x + s * 0.42}" y="${y - s * 0.18}" width="${s * 0.16}" height="${s}" fill="${ribbon}"/>
  <ellipse cx="${x + s * 0.36}" cy="${y - s * 0.3}" rx="${s * 0.17}" ry="${s * 0.1}" fill="none" stroke="${ribbon}" stroke-width="${s * 0.07}" transform="rotate(-24 ${x + s * 0.36} ${y - s * 0.3})"/>
  <ellipse cx="${x + s * 0.64}" cy="${y - s * 0.3}" rx="${s * 0.17}" ry="${s * 0.1}" fill="none" stroke="${ribbon}" stroke-width="${s * 0.07}" transform="rotate(24 ${x + s * 0.64} ${y - s * 0.3})"/>`;
}

/* ---------- template definitions ---------- */
/* layout sizes mirror the existing catalog: landscape 1280x720,
   square 1080x1080, portrait 1080x1350 (social story/post ratio). */

const L = { layout: "landscape", width: 1280, height: 720 };
const S = { layout: "square", width: 1080, height: 1080 };
const P = { layout: "portrait", width: 1080, height: 1350 };

const T = (key, def, x, y, size, color, font = "Inter", align = "center") =>
  ({ key, default: def, x, y, font, size, color, align });

const DEFS = [
  {
    id: "ad-mega-sale-landscape-01", ...L, title: "Mega Sale Web Banner",
    headline: "MEGA SALE", offer: "Up to 50% OFF", sub: "Limited time only — shop your favourites before they are gone.", cta: "Shop Now · yourshop.com",
    photoWindow: { x: 62, y: 12, width: 33, height: 76, radius: 6, shape: "rounded-rect" },
    art: (w, h) => `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b91c1c"/><stop offset="1" stop-color="#7f1d1d"/></linearGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#g)"/>${dots(w, h, "#ffffff", 64, 3, 0.14)}
      <circle cx="${w * 0.08}" cy="${h * 0.92}" r="190" fill="#f59e0b" opacity="0.22"/>
      ${starburst(w * 0.5, h * 0.2, 92, 70, 14, "#fbbf24")}
      <rect x="${w * 0.055}" y="${h * 0.8}" width="${w * 0.34}" height="${h * 0.11}" rx="${h * 0.055}" fill="#ffffff"/>`,
    texts: [
      T("title", "MEGA SALE", 30, 30, 84, "#ffffff", "Playfair Display"),
      T("name", "Up to 50% OFF", 30, 47, 52, "#fde68a"),
      T("message", "Limited time only — shop your favourites before they are gone.", 30, 63, 25, "#fecaca"),
      T("date", "Shop Now · yourshop.com", 22.5, 87.5, 26, "#991b1b"),
    ],
    alt: "Red mega sale web banner template with product photo space and discount badge",
  },
  {
    id: "ad-new-arrival-square-02", ...S, title: "New Arrival Social Post",
    photoWindow: { x: 14, y: 30, width: 72, height: 46, radius: 5, shape: "rounded-rect" },
    art: (w, h) => `<rect width="${w}" height="${h}" fill="#fdf6ec"/>${confetti(w, h, ["#0f6b62", "#e0a44b", "#e66d4b"], 26, 7)}
      <rect x="${w * 0.3}" y="${h * 0.045}" width="${w * 0.4}" height="${h * 0.055}" rx="${h * 0.028}" fill="#0f6b62"/>
      <rect x="${w * 0.12}" y="${h * 0.28}" width="${w * 0.76}" height="${h * 0.5}" rx="28" fill="#ffffff" stroke="#e7dcc8" stroke-width="3"/>
      <rect x="${w * 0.32}" y="${h * 0.895}" width="${w * 0.36}" height="${h * 0.062}" rx="${h * 0.031}" fill="#e66d4b"/>`,
    texts: [
      T("title", "NEW ARRIVAL", 50, 16, 64, "#142b28", "Playfair Display"),
      T("name", "Just Landed", 50, 8.2, 30, "#ffffff"),
      T("message", "Fresh styles added to the collection — be the first to shop them.", 50, 84, 27, "#4c6662"),
      T("date", "Shop the Collection", 50, 93.5, 28, "#ffffff"),
    ],
    alt: "Cream new arrival square social media post template with product photo frame",
  },
  {
    id: "ad-restaurant-landscape-03", ...L, title: "Restaurant Offer Banner",
    photoWindow: { x: 4, y: 10, width: 40, height: 80, radius: 6, shape: "rounded-rect" },
    art: (w, h) => `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2b1608"/><stop offset="1" stop-color="#572a0e"/></linearGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#g)"/>${dots(w, h, "#fbbf24", 72, 2.6, 0.16)}
      <rect x="${w * 0.03}" y="${h * 0.08}" width="${w * 0.42}" height="${h * 0.84}" rx="26" fill="#fff7ea"/>
      <rect x="${w * 0.56}" y="${h * 0.79}" width="${w * 0.3}" height="${h * 0.12}" rx="${h * 0.06}" fill="#e66d4b"/>`,
    texts: [
      T("title", "TASTE THE WEEKEND", 71, 26, 58, "#fff7ea", "Playfair Display"),
      T("name", "Buy 1 Get 1 Free", 71, 43, 46, "#fbbf24"),
      T("message", "On all mains, Friday to Sunday. Dine in or order for delivery.", 71, 60, 25, "#fde8d7"),
      T("date", "Order Now · 0300 1234567", 71, 87, 26, "#ffffff"),
    ],
    alt: "Dark restaurant offer web banner template with food photo space",
  },
  {
    id: "ad-real-estate-square-04", ...S, title: "Real Estate Listing Post",
    photoWindow: { x: 8, y: 8, width: 84, height: 52, radius: 4, shape: "rounded-rect" },
    art: (w, h) => `<rect width="${w}" height="${h}" fill="#10243e"/>
      <rect x="${w * 0.06}" y="${h * 0.06}" width="${w * 0.88}" height="${h * 0.56}" rx="24" fill="#e9eef5"/>
      <rect x="${w * 0.06}" y="${h * 0.5}" width="${w * 0.3}" height="${h * 0.075}" rx="12" fill="#e0a44b"/>
      <rect x="${w * 0.32}" y="${h * 0.885}" width="${w * 0.36}" height="${h * 0.062}" rx="${h * 0.031}" fill="#e0a44b"/>`,
    texts: [
      T("title", "DREAM HOME FOR SALE", 50, 70, 56, "#ffffff", "Playfair Display"),
      T("name", "Rs 1.85 Crore", 21, 55, 32, "#10243e"),
      T("message", "5 Marla · 3 Bed · Near main boulevard, schools and parks.", 50, 79.5, 27, "#c7d3e4"),
      T("date", "Book a Visit · 0321 1234567", 50, 92.5, 27, "#10243e"),
    ],
    alt: "Navy real estate listing square post template with house photo and price badge",
  },
  {
    id: "ad-course-portrait-05", ...P, title: "Course Admission Story",
    photoWindow: null,
    art: (w, h) => `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e3a8a"/><stop offset="1" stop-color="#172554"/></linearGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#g)"/>${dots(w, h, "#93c5fd", 68, 3, 0.2)}
      <circle cx="${w * 0.88}" cy="${h * 0.1}" r="170" fill="#f59e0b" opacity="0.25"/>
      <rect x="${w * 0.14}" y="${h * 0.56}" width="${w * 0.72}" height="${h * 0.2}" rx="28" fill="#ffffff" opacity="0.1" stroke="#93c5fd" stroke-width="2"/>
      <rect x="${w * 0.24}" y="${h * 0.85}" width="${w * 0.52}" height="${h * 0.055}" rx="${h * 0.028}" fill="#f59e0b"/>`,
    texts: [
      T("title", "ADMISSIONS OPEN", 50, 18, 76, "#ffffff", "Playfair Display"),
      T("name", "Web Development Course", 50, 28, 44, "#fbbf24"),
      T("message", "Learn HTML, CSS, JavaScript and React with live projects and a certificate.", 50, 66, 30, "#dbeafe"),
      T("date", "Enroll Now · Limited Seats", 50, 88.5, 30, "#172554"),
    ],
    alt: "Blue course admission portrait story banner template",
  },
  {
    id: "ad-eid-sale-square-06", ...S, title: "Eid Sale Social Post",
    photoWindow: { x: 22, y: 34, width: 56, height: 40, radius: 5, shape: "arch" },
    art: (w, h) => `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#084f39"/><stop offset="1" stop-color="#052e21"/></linearGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#g)"/>${dots(w, h, "#f4d484", 60, 2.6, 0.35)}
      ${crescent(w * 0.84, h * 0.14, 64, "#f4d484")}
      <rect x="${w * 0.2}" y="${h * 0.32}" width="${w * 0.6}" height="${h * 0.44}" rx="30" fill="#fdf8ec"/>
      <rect x="${w * 0.33}" y="${h * 0.885}" width="${w * 0.34}" height="${h * 0.06}" rx="${h * 0.03}" fill="#f4d484"/>`,
    texts: [
      T("title", "EID SALE", 50, 15, 72, "#fdf8ec", "Playfair Display"),
      T("name", "Flat 40% OFF", 50, 24.5, 44, "#f4d484"),
      T("message", "Celebrate Eid in style — festive collection now on sale.", 50, 82, 27, "#d9efe3"),
      T("date", "Shop Now", 50, 92.5, 28, "#084f39"),
    ],
    alt: "Green Eid sale square post template with crescent and arch product photo frame",
  },
  {
    id: "ad-christmas-sale-landscape-07", ...L, title: "Christmas Sale Banner",
    photoWindow: { x: 64, y: 14, width: 30, height: 72, radius: 6, shape: "rounded-rect" },
    art: (w, h) => `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14532d"/><stop offset="1" stop-color="#7f1d1d"/></linearGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#g)"/>${dots(w, h, "#ffffff", 54, 3.4, 0.5)}
      ${tree(w * 0.07, h * 0.98, 300, "#166534")}${tree(w * 0.15, h * 0.98, 210, "#15803d")}
      ${giftBox(w * 0.47, h * 0.78, 92, "#b91c1c", "#fbbf24")}
      <rect x="${w * 0.24}" y="${h * 0.79}" width="${w * 0.26}" height="${h * 0.11}" rx="${h * 0.055}" fill="#ffffff"/>`,
    texts: [
      T("title", "CHRISTMAS SALE", 38, 28, 72, "#ffffff", "Playfair Display"),
      T("name", "Up to 60% OFF", 38, 45, 50, "#fde68a"),
      T("message", "Gifts for everyone on your list — order by 20 December for delivery.", 38, 61, 25, "#dcfce7"),
      T("date", "Shop Gifts Now", 37, 86.5, 27, "#991b1b"),
    ],
    alt: "Christmas sale web banner template with trees, gift box and product photo space",
  },
  {
    id: "ad-grand-opening-square-08", ...S, title: "Grand Opening Post",
    photoWindow: { x: 16, y: 36, width: 68, height: 38, radius: 5, shape: "rounded-rect" },
    art: (w, h) => `<rect width="${w}" height="${h}" fill="#fff7ed"/>${confetti(w, h, ["#ea580c", "#f59e0b", "#0f6b62", "#b0234a"], 40, 21)}
      ${starburst(w * 0.85, h * 0.13, 104, 80, 16, "#ea580c")}
      <rect x="${w * 0.14}" y="${h * 0.34}" width="${w * 0.72}" height="${h * 0.42}" rx="26" fill="#ffffff" stroke="#fed7aa" stroke-width="3"/>
      <rect x="${w * 0.3}" y="${h * 0.885}" width="${w * 0.4}" height="${h * 0.062}" rx="${h * 0.031}" fill="#ea580c"/>`,
    texts: [
      T("title", "GRAND OPENING", 50, 15, 68, "#7c2d12", "Playfair Display"),
      T("name", "25% OFF", 85, 14.5, 36, "#ffffff"),
      T("message", "Our new store is now open — visit us this week for opening offers.", 50, 82, 27, "#9a3412"),
      T("date", "Visit Us Today", 50, 92.5, 28, "#ffffff"),
    ],
    alt: "Grand opening square post template with confetti and discount starburst",
  },
  {
    id: "ad-limited-offer-portrait-09", ...P, title: "Limited Offer Story",
    photoWindow: { x: 14, y: 32, width: 72, height: 38, radius: 5, shape: "rounded-rect" },
    art: (w, h) => `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#581c87"/><stop offset="1" stop-color="#2e1065"/></linearGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#g)"/>${dots(w, h, "#c4b5fd", 62, 3, 0.3)}
      ${starburst(w * 0.5, h * 0.13, 128, 98, 16, "#f59e0b")}
      <rect x="${w * 0.12}" y="${h * 0.3}" width="${w * 0.76}" height="${h * 0.42}" rx="30" fill="#ffffff"/>
      <rect x="${w * 0.24}" y="${h * 0.845}" width="${w * 0.52}" height="${h * 0.055}" rx="${h * 0.028}" fill="#f59e0b"/>`,
    texts: [
      T("title", "LIMITED OFFER", 50, 24, 66, "#ffffff", "Playfair Display"),
      T("name", "70% OFF", 50, 13.8, 44, "#2e1065"),
      T("message", "This weekend only. When it is gone, it is gone.", 50, 77, 30, "#ede9fe"),
      T("date", "Grab the Deal", 50, 88, 30, "#2e1065"),
    ],
    alt: "Purple limited offer portrait story template with starburst discount badge",
  },
  {
    id: "ad-fashion-sale-landscape-10", ...L, title: "Fashion Sale Banner",
    photoWindow: { x: 58, y: 0, width: 42, height: 100, radius: 0, shape: "rounded-rect" },
    art: (w, h) => `<rect width="${w}" height="${h}" fill="#fdf2f8"/>
      <circle cx="${w * 0.1}" cy="${h * 0.15}" r="150" fill="#fbcfe8"/>
      <circle cx="${w * 0.42}" cy="${h * 0.95}" r="200" fill="#f9a8d4" opacity="0.55"/>
      <rect x="${w * 0.58}" y="0" width="${w * 0.42}" height="${h}" fill="#fce7f3"/>
      <rect x="${w * 0.07}" y="${h * 0.78}" width="${w * 0.27}" height="${h * 0.11}" rx="${h * 0.055}" fill="#be185d"/>`,
    texts: [
      T("title", "SEASON SALE", 29, 30, 76, "#831843", "Playfair Display"),
      T("name", "New Styles from Rs 1,499", 29, 47, 40, "#be185d"),
      T("message", "Refresh your wardrobe with this season's must-have pieces.", 29, 62, 25, "#9d4a6e"),
      T("date", "Shop the Look", 20.5, 85.5, 27, "#ffffff"),
    ],
    alt: "Pink fashion sale web banner template with full-height model photo space",
  },
  {
    id: "ad-gym-square-11", ...S, title: "Gym Membership Post",
    photoWindow: { x: 10, y: 30, width: 80, height: 44, radius: 4, shape: "rounded-rect" },
    art: (w, h) => `<rect width="${w}" height="${h}" fill="#111827"/>
      <polygon points="0,${h} ${w * 0.55},${h} ${w * 0.3},0 0,0" fill="#f97316" opacity="0.16"/>
      <rect x="${w * 0.08}" y="${h * 0.28}" width="${w * 0.84}" height="${h * 0.48}" rx="24" fill="#1f2937" stroke="#374151" stroke-width="3"/>
      <rect x="${w * 0.3}" y="${h * 0.885}" width="${w * 0.4}" height="${h * 0.062}" rx="${h * 0.031}" fill="#f97316"/>`,
    texts: [
      T("title", "NO EXCUSES", 50, 14, 76, "#ffffff", "Playfair Display"),
      T("name", "First Month FREE", 50, 22.5, 42, "#fb923c"),
      T("message", "Join this month and train with certified coaches, 6am to 10pm.", 50, 82, 27, "#d1d5db"),
      T("date", "Join Now", 50, 92.5, 28, "#ffffff"),
    ],
    alt: "Dark gym membership square post template with orange accent",
  },
  {
    id: "ad-salon-portrait-12", ...P, title: "Salon Offer Story",
    photoWindow: { x: 18, y: 30, width: 64, height: 40, radius: 5, shape: "arch" },
    art: (w, h) => `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdf4ff"/><stop offset="1" stop-color="#fae8ff"/></linearGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#g)"/>${confetti(w, h, ["#c026d3", "#e0a44b", "#f0abfc"], 22, 33)}
      <rect x="${w * 0.16}" y="${h * 0.28}" width="${w * 0.68}" height="${h * 0.44}" rx="34" fill="#ffffff" stroke="#f0abfc" stroke-width="3"/>
      <rect x="${w * 0.26}" y="${h * 0.845}" width="${w * 0.48}" height="${h * 0.055}" rx="${h * 0.028}" fill="#a21caf"/>`,
    texts: [
      T("title", "GLOW UP TIME", 50, 15, 68, "#701a75", "Playfair Display"),
      T("name", "Bridal Packages 30% OFF", 50, 22.5, 38, "#a21caf"),
      T("message", "Hair, makeup and mehndi packages for your big day. Book your slot.", 50, 77, 30, "#86198f"),
      T("date", "Book Appointment", 50, 88, 30, "#ffffff"),
    ],
    alt: "Salon bridal offer portrait story template with arch photo frame",
  },
  {
    id: "ad-tech-landscape-13", ...L, title: "Tech Product Banner",
    photoWindow: { x: 63, y: 16, width: 30, height: 68, radius: 8, shape: "rounded-rect" },
    art: (w, h) => `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f172a"/><stop offset="1" stop-color="#1e3a5f"/></linearGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#g)"/>${dots(w, h, "#38bdf8", 58, 2.4, 0.28)}
      <circle cx="${w * 0.78}" cy="${h * 0.5}" r="250" fill="#0ea5e9" opacity="0.16"/>
      <rect x="${w * 0.615}" y="${h * 0.135}" width="${w * 0.33}" height="${h * 0.73}" rx="34" fill="#e2e8f0"/>
      <rect x="${w * 0.06}" y="${h * 0.78}" width="${w * 0.26}" height="${h * 0.11}" rx="${h * 0.055}" fill="#0ea5e9"/>`,
    texts: [
      T("title", "NEXT-GEN POWER", 30, 30, 68, "#ffffff", "Playfair Display"),
      T("name", "Now Available", 30, 46, 44, "#38bdf8"),
      T("message", "Faster, smarter, longer battery life. Upgrade today with easy installments.", 30, 61, 25, "#cbd5e1"),
      T("date", "Pre-Order Now", 19, 85.5, 27, "#ffffff"),
    ],
    alt: "Dark tech product launch web banner template with device photo space",
  },
  {
    id: "ad-bakery-square-14", ...S, title: "Bakery Fresh Post",
    photoWindow: { x: 20, y: 32, width: 60, height: 40, radius: 50, shape: "circle" },
    art: (w, h) => `<rect width="${w}" height="${h}" fill="#fffbeb"/>${dots(w, h, "#f59e0b", 66, 3, 0.25)}
      <circle cx="${w / 2}" cy="${h * 0.52}" r="${w * 0.335}" fill="#ffffff" stroke="#fcd34d" stroke-width="4"/>
      <rect x="${w * 0.32}" y="${h * 0.885}" width="${w * 0.36}" height="${h * 0.062}" rx="${h * 0.031}" fill="#b45309"/>`,
    texts: [
      T("title", "FRESH FROM THE OVEN", 50, 14, 58, "#78350f", "Playfair Display"),
      T("name", "Cakes from Rs 1,200", 50, 22.5, 38, "#b45309"),
      T("message", "Custom birthday and wedding cakes, baked to order every morning.", 50, 81.5, 27, "#92400e"),
      T("date", "Order Your Cake", 50, 92.5, 28, "#ffffff"),
    ],
    alt: "Bakery square post template with circular cake photo frame",
  },
  {
    id: "ad-travel-landscape-15", ...L, title: "Travel Deal Banner",
    photoWindow: { x: 55, y: 10, width: 40, height: 80, radius: 6, shape: "rounded-rect" },
    art: (w, h) => `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c4a6e"/><stop offset="1" stop-color="#0369a1"/></linearGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#g)"/>
      <circle cx="${w * 0.12}" cy="${h * 0.18}" r="54" fill="#fde68a"/>
      ${wave(w, h * 0.86, 46, "#38bdf8", 0.35)}${wave(w, h * 0.93, 40, "#7dd3fc", 0.4)}
      <rect x="${w * 0.535}" y="${h * 0.08}" width="${w * 0.43}" height="${h * 0.84}" rx="26" fill="#f0f9ff"/>
      <rect x="${w * 0.06}" y="${h * 0.68}" width="${w * 0.27}" height="${h * 0.11}" rx="${h * 0.055}" fill="#f59e0b"/>`,
    texts: [
      T("title", "ESCAPE TO THE NORTH", 27, 28, 60, "#ffffff", "Playfair Display"),
      T("name", "3-Day Tour Rs 18,999", 27, 44, 42, "#fde68a"),
      T("message", "Hunza and Skardu packages with hotel, transport and guide included.", 27, 58, 25, "#e0f2fe"),
      T("date", "Book Your Trip", 19.5, 75.5, 27, "#ffffff"),
    ],
    alt: "Travel tour deal web banner template with destination photo space and waves",
  },
  {
    id: "ad-back-to-school-square-16", ...S, title: "Back to School Post",
    photoWindow: { x: 16, y: 34, width: 68, height: 38, radius: 5, shape: "rounded-rect" },
    art: (w, h) => `<rect width="${w}" height="${h}" fill="#eff6ff"/>${dots(w, h, "#3b82f6", 60, 3, 0.22)}
      <rect x="${w * 0.14}" y="${h * 0.32}" width="${w * 0.72}" height="${h * 0.42}" rx="26" fill="#ffffff" stroke="#bfdbfe" stroke-width="3"/>
      ${starburst(w * 0.86, h * 0.14, 96, 74, 14, "#f59e0b")}
      <rect x="${w * 0.31}" y="${h * 0.885}" width="${w * 0.38}" height="${h * 0.062}" rx="${h * 0.031}" fill="#2563eb"/>`,
    texts: [
      T("title", "BACK TO SCHOOL", 46, 15, 64, "#1e3a8a", "Playfair Display"),
      T("name", "30% OFF", 86, 15, 34, "#ffffff"),
      T("message", "Bags, shoes, uniforms and stationery — everything for the new term.", 50, 82, 27, "#3b5bdb"),
      T("date", "Shop School Essentials", 50, 92.5, 27, "#ffffff"),
    ],
    alt: "Back to school sale square post template with product photo frame",
  },
  {
    id: "ad-flash-sale-portrait-17", ...P, title: "Flash Sale Story",
    photoWindow: null,
    art: (w, h) => `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dc2626"/><stop offset="1" stop-color="#ea580c"/></linearGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#g)"/>${confetti(w, h, ["#ffffff", "#fde68a", "#7f1d1d"], 34, 51)}
      <circle cx="${w / 2}" cy="${h * 0.42}" r="${w * 0.34}" fill="#ffffff"/>
      <rect x="${w * 0.24}" y="${h * 0.845}" width="${w * 0.52}" height="${h * 0.055}" rx="${h * 0.028}" fill="#ffffff"/>`,
    texts: [
      T("title", "FLASH SALE", 50, 16, 84, "#ffffff", "Playfair Display"),
      T("name", "80% OFF", 50, 43.5, 92, "#dc2626", "Playfair Display"),
      T("message", "24 hours only — everything must go. No code needed.", 50, 68, 32, "#ffedd5"),
      T("date", "Shop Before Midnight", 50, 88, 30, "#c2410c"),
    ],
    alt: "Red flash sale portrait story template with big discount circle",
  },
  {
    id: "ad-new-year-sale-landscape-18", ...L, title: "New Year Sale Banner",
    photoWindow: { x: 65, y: 14, width: 29, height: 72, radius: 6, shape: "rounded-rect" },
    art: (w, h) => `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#18245c"/><stop offset="1" stop-color="#25357f"/></linearGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#g)"/>${dots(w, h, "#f4d484", 50, 2.8, 0.55)}
      ${starburst(w * 0.14, h * 0.2, 58, 20, 12, "#f4d484", 0.9)}${starburst(w * 0.52, h * 0.14, 42, 14, 12, "#f9a8d4", 0.85)}
      ${giftBox(w * 0.46, h * 0.74, 84, "#25357f", "#f4d484")}
      <rect x="${w * 0.08}" y="${h * 0.79}" width="${w * 0.27}" height="${h * 0.11}" rx="${h * 0.055}" fill="#f4d484"/>`,
    texts: [
      T("title", "NEW YEAR SALE", 32, 30, 72, "#ffffff", "Playfair Display"),
      T("name", "Start Fresh — 50% OFF", 32, 47, 44, "#f4d484"),
      T("message", "Ring in the new year with our biggest savings of the season.", 32, 62, 25, "#dbe4ff"),
      T("date", "Shop the Sale", 21.5, 86.5, 27, "#18245c"),
    ],
    alt: "Navy and gold new year sale web banner template with fireworks and gift box",
  },
];

/* ---------- render ---------- */

function overlaySvg(def) {
  const { width: w, height: h, photoWindow: win } = def;
  if (!win) return null;
  const x = (win.x / 100) * w, y = (win.y / 100) * h;
  const ww = (win.width / 100) * w, hh = (win.height / 100) * h;
  const r = Math.min(ww, hh) * ((win.radius ?? 5) / 100);
  let shape;
  if (win.shape === "circle") shape = `<circle cx="${x + ww / 2}" cy="${y + hh / 2}" r="${Math.min(ww, hh) / 2}"/>`;
  else if (win.shape === "arch") {
    const ar = ww / 2;
    shape = `<path d="M ${x} ${y + hh} L ${x} ${y + ar} A ${ar} ${ar} 0 0 1 ${x + ww} ${y + ar} L ${x + ww} ${y + hh} Z"/>`;
  } else shape = `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" rx="${r}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><mask id="m"><rect width="${w}" height="${h}" fill="white"/><g fill="black">${shape}</g></mask></defs></svg>`;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const entries = [];

  for (const def of DEFS) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${def.width}" height="${def.height}" viewBox="0 0 ${def.width} ${def.height}">${def.art(def.width, def.height)}</svg>`;
    const bgPath = path.join(OUT_DIR, `${def.id}.webp`);
    await sharp(Buffer.from(svg)).webp({ quality: 88 }).toFile(bgPath);

    if (def.photoWindow) {
      // Overlay = background with the photo window punched transparent,
      // matching scripts/make-overlays.mjs output convention.
      const mask = overlaySvg(def);
      const overlay = await sharp(bgPath)
        .ensureAlpha()
        .composite([{ input: Buffer.from(mask.replace("</defs></svg>", `</defs><rect width="${def.width}" height="${def.height}" fill="white" mask="url(#m)"/></svg>`)), blend: "dest-in" }])
        .webp({ quality: 88 })
        .toBuffer();
      await writeFile(path.join(OUT_DIR, `${def.id}-overlay.webp`), overlay);
    }

    entries.push({
      id: def.id,
      occasion: "Ads & Banners",
      category: CATEGORY,
      title: def.title,
      layout: def.layout,
      isPremium: false,
      background: `/templates/${CATEGORY}/${def.id}.webp`,
      width: def.width,
      height: def.height,
      texts: def.texts,
      photo: { x: 50, y: 42, width: 64, height: 48, shape: "rounded" },
      photoWindow: def.photoWindow,
      alt: def.alt,
    });
    console.log("rendered", def.id);
  }

  const catalogPath = path.join(ROOT, "data", "templates-catalog.json");
  const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
  // Replace only the generated entries; keep any extra ad templates merged
  // in from Sanity by scripts/fetch-sanity.mjs (which runs before this).
  const generatedIds = new Set(entries.map((t) => t.id));
  const kept = catalog.filter((t) => t.category !== CATEGORY || !generatedIds.has(t.id));
  // Catalog is stored minified (single line) — keep it that way.
  await writeFile(catalogPath, JSON.stringify([...kept, ...entries]));
  console.log(`catalog: ${kept.length} existing + ${entries.length} ad templates`);
}

main().catch((err) => { console.error(err); process.exit(1); });
