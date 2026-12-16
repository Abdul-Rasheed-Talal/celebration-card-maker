/**
 * Builds all 20 studio-grade commercial Ad & Product Banner templates
 * from scripts/ad-art/*.jpg into public/templates/ad-banner-maker/*.webp,
 * applies tasteful editorial scrims on full-bleed photos for crisp text contrast,
 * punches clean transparent -overlay.webp cutouts for product photo frames,
 * saves public/samples/product-ad.webp, and updates data/templates-catalog.json.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "scripts", "ad-art");
const OUT_DIR = path.join(ROOT, "public", "templates", "ad-banner-maker");
const SAMPLES_DIR = path.join(ROOT, "public", "samples");
const CATALOG_PATH = path.join(ROOT, "data", "templates-catalog.json");

const DIMS = {
  landscape: { width: 1280, height: 720 },
  square: { width: 1080, height: 1080 },
  portrait: { width: 900, height: 1200 },
};

function shapeMarkup(win, x, y, width, height) {
  const radius = Math.max(0, Math.min(width, height) * ((win.radius ?? 6) / 100));
  const cx = x + width / 2;
  const cy = y + height / 2;
  switch (win.shape) {
    case "arch": {
      const r = Math.min(width / 2, height);
      return `<path d="M ${x} ${y + height} L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + width} ${y + r} L ${x + width} ${y + height} Z" />`;
    }
    case "circle":
      return `<circle cx="${cx}" cy="${cy}" r="${Math.min(width, height) / 2}" />`;
    case "oval":
      return `<ellipse cx="${cx}" cy="${cy}" rx="${width / 2}" ry="${height / 2}" />`;
    default:
      return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" />`;
  }
}

async function punchOverlay(bgWebpBuffer, width, height, photoWindow) {
  const { data: source } = await sharp(bgWebpBuffer)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const x = (photoWindow.x / 100) * width;
  const y = (photoWindow.y / 100) * height;
  const w = (photoWindow.width / 100) * width;
  const h = (photoWindow.height / 100) * height;

  const maskSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
      `<rect width="${width}" height="${height}" fill="white"/>` +
      `<g fill="black">${shapeMarkup(photoWindow, x, y, w, h)}</g>` +
      `</svg>`,
  );

  const maskAlpha = await sharp(maskSvg)
    .resize(width, height, { fit: "fill" })
    .extractChannel(0)
    .raw()
    .toBuffer();

  const out = Buffer.from(source);
  for (let i = 0; i < width * height; i += 1) {
    const aIdx = i * 4 + 3;
    out[aIdx] = Math.round((out[aIdx] * maskAlpha[i]) / 255);
  }

  return sharp(out, { raw: { width, height, channels: 4 } })
    .webp({ quality: 88, alphaQuality: 96 })
    .toBuffer();
}

function scrimSvg(id, w, h) {
  switch (id) {
    case "ad-real-estate-square-04":
      return Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">` +
          `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">` +
          `<stop offset="0%" stop-color="#0B192C" stop-opacity="0"/>` +
          `<stop offset="46%" stop-color="#0B192C" stop-opacity="0.12"/>` +
          `<stop offset="56%" stop-color="#0B192C" stop-opacity="0.92"/>` +
          `<stop offset="100%" stop-color="#091526" stop-opacity="0.98"/>` +
          `</linearGradient></defs>` +
          `<rect width="${w}" height="${h}" fill="url(#g)"/>` +
          `<line x1="${w * 0.12}" y1="${h * 0.56}" x2="${w * 0.88}" y2="${h * 0.56}" stroke="#E6C77A" stroke-width="2" opacity="0.85"/>` +
          `</svg>`,
      );
    case "ad-grand-opening-square-08":
      return Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">` +
          `<defs><radialGradient id="g" cx="50%" cy="50%" r="65%">` +
          `<stop offset="0%" stop-color="#1A120B" stop-opacity="0.72"/>` +
          `<stop offset="100%" stop-color="#140D07" stop-opacity="0.45"/>` +
          `</radialGradient></defs>` +
          `<rect width="${w}" height="${h}" fill="url(#g)"/>` +
          `<rect x="44" y="44" width="${w - 88}" height="${h - 88}" rx="12" fill="none" stroke="#E8C97F" stroke-width="2" opacity="0.75"/>` +
          `</svg>`,
      );
    case "ad-salon-portrait-12":
      return Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">` +
          `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">` +
          `<stop offset="0%" stop-color="#331520" stop-opacity="0.88"/>` +
          `<stop offset="52%" stop-color="#331520" stop-opacity="0.76"/>` +
          `<stop offset="76%" stop-color="#331520" stop-opacity="0.28"/>` +
          `<stop offset="100%" stop-color="#331520" stop-opacity="0.65"/>` +
          `</linearGradient></defs>` +
          `<rect width="${w}" height="${h}" fill="url(#g)"/>` +
          `<rect x="36" y="36" width="${w - 72}" height="${h - 72}" rx="14" fill="none" stroke="#F5C6D4" stroke-width="1.5" opacity="0.6"/>` +
          `</svg>`,
      );
    case "ad-travel-landscape-15":
      return Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">` +
          `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0">` +
          `<stop offset="0%" stop-color="#042E3D" stop-opacity="0.90"/>` +
          `<stop offset="48%" stop-color="#063B4D" stop-opacity="0.74"/>` +
          `<stop offset="72%" stop-color="#063B4D" stop-opacity="0.18"/>` +
          `<stop offset="100%" stop-color="#063B4D" stop-opacity="0"/>` +
          `</linearGradient></defs>` +
          `<rect width="${w}" height="${h}" fill="url(#g)"/>` +
          `</svg>`,
      );
    case "ad-back-to-school-square-16":
      return Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">` +
          `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">` +
          `<stop offset="0%" stop-color="#0F172A" stop-opacity="0.78"/>` +
          `<stop offset="50%" stop-color="#0F172A" stop-opacity="0.52"/>` +
          `<stop offset="100%" stop-color="#0F172A" stop-opacity="0.82"/>` +
          `</linearGradient></defs>` +
          `<rect width="${w}" height="${h}" fill="url(#g)"/>` +
          `<rect x="40" y="40" width="${w - 80}" height="${h - 80}" rx="12" fill="none" stroke="#FDE047" stroke-width="2" opacity="0.5"/>` +
          `</svg>`,
      );
    case "ad-sneaker-drop-portrait-20":
      return Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">` +
          `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">` +
          `<stop offset="0%" stop-color="#090B10" stop-opacity="0.90"/>` +
          `<stop offset="30%" stop-color="#090B10" stop-opacity="0.40"/>` +
          `<stop offset="68%" stop-color="#090B10" stop-opacity="0.25"/>` +
          `<stop offset="82%" stop-color="#090B10" stop-opacity="0.86"/>` +
          `<stop offset="100%" stop-color="#090B10" stop-opacity="0.96"/>` +
          `</linearGradient></defs>` +
          `<rect width="${w}" height="${h}" fill="url(#g)"/>` +
          `</svg>`,
      );
    default:
      return null;
  }
}

const AD_TEMPLATES = [
  {
    id: "ad-mega-sale-landscape-01",
    title: "Luxury Crimson Mega Sale Web Banner",
    layout: "landscape",
    photoWindow: null,
    texts: [
      { key: "title", default: "MEGA SALE", x: 7, y: 16, font: "Playfair Display", size: 68, color: "#FFFFFF", align: "left" },
      { key: "name", default: "UP TO 50% OFF", x: 7, y: 40, font: "Inter", size: 42, color: "#F4D484", align: "left" },
      { key: "message", default: "Luxury seasonal markdowns — this weekend only", x: 7, y: 58, font: "Inter", size: 22, color: "#F8ECE6", align: "left" },
      { key: "date", default: "SHOP NOW · FREE SHIPPING", x: 7, y: 76, font: "Inter", size: 20, color: "#F4D484", align: "left" },
    ],
    alt: "Deep crimson and metallic gold luxury mega sale widescreen ad banner template",
    seoTitle: "Luxury Crimson Mega Sale Banner — Free Editable Ad Template",
    seoDescription: "Customise this deep crimson and gold Mega Sale 16:9 web banner free. Edit discount, headline, and CTA, then download in HD.",
    description: "High-impact crimson velvet and brushed-gold commercial banner made for Black Friday, seasonal sales, and storewide promotions.",
    tags: ["mega sale", "black friday", "web banner", "sale ad", "ecommerce promo"],
  },
  {
    id: "ad-new-arrival-square-02",
    title: "Travertine Podium Product Launch Ad",
    layout: "square",
    photoWindow: { x: 22, y: 20, width: 56, height: 50, radius: 6, shape: "rounded-rect" },
    texts: [
      { key: "title", default: "NEW ARRIVAL", x: 50, y: 6, font: "Playfair Display", size: 50, color: "#2B1D14", align: "center" },
      { key: "name", default: "Autumn Signature Collection", x: 50, y: 74, font: "Playfair Display", size: 34, color: "#2B1D14", align: "center" },
      { key: "message", default: "Crafted in small batches · Limited stock", x: 50, y: 83, font: "Inter", size: 22, color: "#5C4938", align: "center" },
      { key: "date", default: "SHOP THE DROP →", x: 50, y: 91, font: "Inter", size: 20, color: "#0F6B62", align: "center" },
    ],
    alt: "Warm travertine studio podium square product launch ad template with photo frame",
    seoTitle: "Product Launch Square Ad Template — Travertine Studio Style",
    seoDescription: "Showcase your new product on a luxury sunlit travertine studio ad template. Drop in your product photo and download HD free.",
    description: "Minimalist editorial square ad template featuring sunlit travertine tones and a clean framed slot for your product photo.",
    tags: ["product ad", "new arrival", "instagram post", "minimalist ad", "ecommerce"],
  },
  {
    id: "ad-restaurant-landscape-03",
    title: "Gourmet Burger & Bistro Promo Banner",
    layout: "landscape",
    photoWindow: null,
    texts: [
      { key: "title", default: "CHEF'S SPECIAL", x: 6, y: 16, font: "Playfair Display", size: 58, color: "#FFFFFF", align: "left" },
      { key: "name", default: "BUY 1 GET 1 FREE", x: 6, y: 38, font: "Inter", size: 38, color: "#F5B942", align: "left" },
      { key: "message", default: "Wood-fired gourmet burgers & loaded fries · Fri–Sun", x: 6, y: 56, font: "Inter", size: 21, color: "#ECE5DF", align: "left" },
      { key: "date", default: "ORDER ON WHATSAPP · 0300-0000000", x: 6, y: 76, font: "Inter", size: 19, color: "#F5B942", align: "left" },
    ],
    alt: "Moody gourmet restaurant and burger offer widescreen promotional banner template",
    seoTitle: "Restaurant & Cafe Promo Banner — Free Editable Food Ad",
    seoDescription: "Promote restaurant deals, bistro combos, and food delivery offers with this gourmet 16:9 ad banner template.",
    description: "Rich editorial food photography paired with a dark slate text zone for restaurant deals, cafe menus, and delivery promotions.",
    tags: ["restaurant ad", "food promo", "burger deal", "cafe banner", "whatsapp order"],
  },
  {
    id: "ad-real-estate-square-04",
    title: "Luxury Villa Real Estate Listing Ad",
    layout: "square",
    photoWindow: null,
    texts: [
      { key: "title", default: "LUXURY RESIDENCES", x: 50, y: 60, font: "Playfair Display", size: 46, color: "#FFFFFF", align: "center" },
      { key: "name", default: "3 & 4 Bed Modern Villas", x: 50, y: 71, font: "Inter", size: 30, color: "#E6C77A", align: "center" },
      { key: "message", default: "Easy 3-year installment plan · Prime gated community", x: 50, y: 80, font: "Inter", size: 21, color: "#E2E8F0", align: "center" },
      { key: "date", default: "BOOK A PRIVATE VIEWING · 0300-0000000", x: 50, y: 90, font: "Inter", size: 19, color: "#E6C77A", align: "center" },
    ],
    alt: "Modern waterfront architecture luxury real estate square listing ad template",
    seoTitle: "Luxury Real Estate Social Ad Template — Free Property Banner",
    seoDescription: "Advertise villas, apartments, and real estate projects with this navy and gold square property ad template.",
    description: "Refined deep-navy and champagne-gold real estate social ad showcasing contemporary waterfront architecture.",
    tags: ["real estate ad", "property listing", "villa promo", "instagram ad", "business banner"],
  },
  {
    id: "ad-course-portrait-05",
    title: "Modern Online Academy & Course Poster",
    layout: "portrait",
    photoWindow: null,
    texts: [
      { key: "title", default: "ADMISSIONS OPEN", x: 50, y: 15, font: "Inter", size: 54, color: "#FFFFFF", align: "center" },
      { key: "name", default: "UI/UX & AI Design Bootcamp", x: 50, y: 34, font: "Playfair Display", size: 40, color: "#F4D484", align: "center" },
      { key: "message", default: "Live mentor classes · Portfolio projects · Verified certificate", x: 50, y: 52, font: "Inter", size: 24, color: "#E5ECFF", align: "center" },
      { key: "date", default: "LIMITED SEATS · ENROLL NOW", x: 50, y: 78, font: "Inter", size: 22, color: "#F4D484", align: "center" },
    ],
    alt: "Royal sapphire modern online course and academy portrait poster template",
    seoTitle: "Online Course & Academy Admissions Poster — Free Template",
    seoDescription: "Promote workshops, bootcamps, and coaching classes with this modern sapphire blue admissions story poster.",
    description: "Clean EdTech-inspired portrait poster designed for online courses, coaching institutes, webinars, and workshop registrations.",
    tags: ["online course ad", "admissions open", "workshop poster", "education banner", "story ad"],
  },
  {
    id: "ad-eid-sale-square-06",
    title: "Royal Emerald Eid Collection Sale Ad",
    layout: "square",
    photoWindow: null,
    texts: [
      { key: "title", default: "EID FESTIVE SALE", x: 50, y: 26, font: "Playfair Display", size: 52, color: "#F4D484", align: "center" },
      { key: "name", default: "FLAT 30% OFF", x: 50, y: 45, font: "Inter", size: 46, color: "#FFFFFF", align: "center" },
      { key: "message", default: "Pret, luxury lawn & festive jewelry — in-store & online", x: 50, y: 61, font: "Inter", size: 22, color: "#E6F4EE", align: "center" },
      { key: "date", default: "SHOP BEFORE CHAND RAAT", x: 50, y: 77, font: "Inter", size: 20, color: "#F4D484", align: "center" },
    ],
    alt: "Deep emerald and brushed gold lantern luxury Eid sale square banner template",
    seoTitle: "Eid Sale Boutique Ad Template — Emerald & Gold Banner",
    seoDescription: "Promote Eid fashion collections and festive discounts with this luxury emerald and gold lantern square ad template.",
    description: "Boutique emerald silk and gold lantern ad template created for Eid lawn sales, festive clothing drops, and holiday offers.",
    tags: ["eid sale", "festive sale", "boutique ad", "fashion promo", "instagram sale"],
  },
  {
    id: "ad-christmas-sale-landscape-07",
    title: "Evergreen & Gold Christmas Sale Banner",
    layout: "landscape",
    photoWindow: null,
    texts: [
      { key: "title", default: "HOLIDAY GIFT SALE", x: 6, y: 18, font: "Playfair Display", size: 56, color: "#FFFFFF", align: "left" },
      { key: "name", default: "SAVE UP TO 40%", x: 6, y: 40, font: "Inter", size: 40, color: "#F4D484", align: "left" },
      { key: "message", default: "Festive gift sets & winter favourites — order by Dec 21", x: 6, y: 58, font: "Inter", size: 21, color: "#E6EFEA", align: "left" },
      { key: "date", default: "SHOP HOLIDAY DEALS →", x: 6, y: 76, font: "Inter", size: 19, color: "#F4D484", align: "left" },
    ],
    alt: "Deep evergreen pine and matte gold ornaments Christmas holiday sale widescreen banner",
    seoTitle: "Christmas Holiday Sale Web Banner — Free Editable Ad",
    seoDescription: "Launch holiday gift offers with this evergreen pine and matte gold 16:9 Christmas sale banner template.",
    description: "Refined evergreen velvet and gold ornament banner tailored for December gift guides, holiday store discounts, and seasonal email headers.",
    tags: ["christmas sale", "holiday banner", "gift sale", "winter promo", "web banner"],
  },
  {
    id: "ad-grand-opening-square-08",
    title: "Golden Bokeh Grand Opening Announcement",
    layout: "square",
    photoWindow: null,
    texts: [
      { key: "title", default: "GRAND OPENING", x: 50, y: 24, font: "Playfair Display", size: 56, color: "#FFFFFF", align: "center" },
      { key: "name", default: "20% Off Opening Week", x: 50, y: 44, font: "Playfair Display", size: 38, color: "#F4D484", align: "center" },
      { key: "message", default: "Visit our new flagship studio for complimentary treats & launch offers", x: 50, y: 60, font: "Inter", size: 22, color: "#F5ECE0", align: "center" },
      { key: "date", default: "SATURDAY · 11 AM – 9 PM", x: 50, y: 77, font: "Inter", size: 20, color: "#F4D484", align: "center" },
    ],
    alt: "Warm champagne gold bokeh lights grand opening square announcement banner",
    seoTitle: "Grand Opening Store Announcement Ad — Champagne Gold Template",
    seoDescription: "Announce a new store, jewelry studio, or boutique launch with this shimmering golden bokeh grand opening ad.",
    description: "Warm champagne-gold bokeh lights framed with a hairline gold border for boutique openings, jewelry launches, and flagship events.",
    tags: ["grand opening", "store launch", "business announcement", "gold banner", "social ad"],
  },
  {
    id: "ad-limited-offer-portrait-09",
    title: "Terracotta Studio Product Story Ad",
    layout: "portrait",
    photoWindow: { x: 18, y: 28, width: 64, height: 42, radius: 6, shape: "rounded-rect" },
    texts: [
      { key: "title", default: "LIMITED OFFER", x: 50, y: 8, font: "Inter", size: 50, color: "#FFFFFF", align: "center" },
      { key: "name", default: "ONLY $29 TODAY", x: 50, y: 18, font: "Playfair Display", size: 36, color: "#FFE3B8", align: "center" },
      { key: "message", default: "Bestselling studio edition · Free express delivery", x: 50, y: 75, font: "Inter", size: 23, color: "#FFF6EC", align: "center" },
      { key: "date", default: "TAP TO ORDER NOW", x: 50, y: 86, font: "Inter", size: 21, color: "#FFE3B8", align: "center" },
    ],
    alt: "Warm terracotta studio pedestal vertical story product ad template with photo frame",
    seoTitle: "Vertical Product Promo Story Template — Terracotta Studio",
    seoDescription: "Create scroll-stopping Instagram and WhatsApp product stories with this warm terracotta studio promo template.",
    description: "Warm terracotta and amber vertical story template with a center product frame built for Instagram Stories, Reels covers, and WhatsApp Status.",
    tags: ["product story", "limited offer", "instagram story ad", "whatsapp status ad", "ecommerce"],
  },
  {
    id: "ad-fashion-sale-landscape-10",
    title: "Editorial Minimalist Fashion Sale Banner",
    layout: "landscape",
    photoWindow: null,
    texts: [
      { key: "title", default: "SEASONAL EDIT", x: 6, y: 18, font: "Playfair Display", size: 58, color: "#261E19", align: "left" },
      { key: "name", default: "UP TO 40% OFF", x: 6, y: 40, font: "Inter", size: 38, color: "#8F4A3E", align: "left" },
      { key: "message", default: "Linen essentials, resort wear & signature accessories", x: 6, y: 58, font: "Inter", size: 22, color: "#57483F", align: "left" },
      { key: "date", default: "EXPLORE THE COLLECTION →", x: 6, y: 76, font: "Inter", size: 19, color: "#261E19", align: "left" },
    ],
    alt: "Sand blush minimalist fashion editorial sale banner with silk drape and handbag",
    seoTitle: "Editorial Fashion Sale Web Banner — Free Boutique Ad",
    seoDescription: "Showcase clothing collections and fashion markdowns with this Vogue-inspired sand-blush 16:9 banner template.",
    description: "Magazine-inspired sand-blush fashion studio banner with silk drape and neutral leather accessories for boutique seasonal markdowns.",
    tags: ["fashion sale", "clothing ad", "boutique banner", "editorial ad", "lookbook promo"],
  },
  {
    id: "ad-gym-square-11",
    title: "High-Energy Fitness & Gym Promo Ad",
    layout: "square",
    photoWindow: null,
    texts: [
      { key: "title", default: "TRANSFORM NOW", x: 50, y: 20, font: "Inter", size: 54, color: "#FFFFFF", align: "center" },
      { key: "name", default: "FIRST MONTH 50% OFF", x: 50, y: 39, font: "Inter", size: 40, color: "#B8FF3B", align: "center" },
      { key: "message", default: "Personal coaching · Strength zone · HIIT & recovery studio", x: 50, y: 56, font: "Inter", size: 22, color: "#E2E8F0", align: "center" },
      { key: "date", default: "CLAIM YOUR FREE TRIAL PASS", x: 50, y: 72, font: "Inter", size: 20, color: "#B8FF3B", align: "center" },
    ],
    alt: "Dark obsidian and electric lime high-impact gym membership promo square ad",
    seoTitle: "Fitness & Gym Membership Promo Ad — Free Social Template",
    seoDescription: "Promote gym memberships, personal training, and fitness bootcamps with this bold obsidian and neon-lime square ad.",
    description: "Athletic obsidian and electric-lime promotional square designed for gyms, personal trainers, and fitness studio trial offers.",
    tags: ["gym ad", "fitness promo", "personal training", "workout banner", "membership deal"],
  },
  {
    id: "ad-salon-portrait-12",
    title: "Rose Petal Luxury Spa & Salon Poster",
    layout: "portrait",
    photoWindow: null,
    texts: [
      { key: "title", default: "GLOW & UNWIND", x: 50, y: 14, font: "Playfair Display", size: 54, color: "#FFFFFF", align: "center" },
      { key: "name", default: "Bridal & Facial Packages", x: 50, y: 30, font: "Great Vibes", size: 52, color: "#FFD6E0", align: "center" },
      { key: "message", default: "Hydra-facial, hair spa & luxury manicure — 25% off weekdays", x: 50, y: 46, font: "Inter", size: 23, color: "#FFF2F5", align: "center" },
      { key: "date", default: "BOOK APPOINTMENT · 0300-0000000", x: 50, y: 86, font: "Inter", size: 20, color: "#FFD6E0", align: "center" },
    ],
    alt: "Luxury rose petal milk spa bath beauty salon and wellness portrait poster template",
    seoTitle: "Beauty Salon & Spa Promo Poster — Rose Petal Template",
    seoDescription: "Advertise facials, bridal makeup, and luxury spa packages with this rose-petal portrait beauty salon poster.",
    description: "Lush rose-petal spa photography paired with a soft rose-tinted editorial scrim for beauty salons, skincare clinics, and wellness retreats.",
    tags: ["salon ad", "spa promo", "beauty poster", "bridal package", "skincare clinic"],
  },
  {
    id: "ad-tech-landscape-13",
    title: "Anodized Graphite Tech & Gadget Launch Banner",
    layout: "landscape",
    photoWindow: { x: 58, y: 14, width: 35, height: 72, radius: 6, shape: "rounded-rect" },
    texts: [
      { key: "title", default: "NEXT-GEN AUDIO", x: 6, y: 18, font: "Inter", size: 56, color: "#FFFFFF", align: "left" },
      { key: "name", default: "PRE-ORDER & SAVE $50", x: 6, y: 40, font: "Inter", size: 36, color: "#67E8F9", align: "left" },
      { key: "message", default: "Active noise cancellation · 48-hour battery · Studio clarity", x: 6, y: 58, font: "Inter", size: 21, color: "#D6DEEA", align: "left" },
      { key: "date", default: "ORDER NOW · 2-YEAR WARRANTY", x: 6, y: 76, font: "Inter", size: 19, color: "#67E8F9", align: "left" },
    ],
    alt: "Dark anodized graphite and cyan rim light tech gadget launch web banner with product slot",
    seoTitle: "Tech & Electronics Product Launch Banner — Free Ad Template",
    seoDescription: "Launch headphones, gadgets, phones, and SaaS tools with this sleek dark graphite 16:9 tech product banner.",
    description: "Sleek anodized graphite banner with iridescent studio rim lighting and a clean right-side frame for your product photo.",
    tags: ["tech ad", "gadget launch", "electronics banner", "product promo", "web banner"],
  },
  {
    id: "ad-bakery-square-14",
    title: "Artisan Bakery & Coffee Shop Promo Ad",
    layout: "square",
    photoWindow: null,
    texts: [
      { key: "title", default: "FRESHLY BAKED", x: 50, y: 11, font: "Playfair Display", size: 54, color: "#3B2314", align: "center" },
      { key: "name", default: "Coffee + Croissant $6", x: 50, y: 27, font: "Inter", size: 36, color: "#9A4A1F", align: "center" },
      { key: "message", default: "Handmade sourdough, warm pastries & specialty espresso every morning", x: 50, y: 40, font: "Inter", size: 22, color: "#573C2C", align: "center" },
      { key: "date", default: "OPEN DAILY 7 AM – 8 PM", x: 50, y: 52, font: "Inter", size: 20, color: "#3B2314", align: "center" },
    ],
    alt: "Sunlit artisan bakery croissants and latte coffee shop square promo ad template",
    seoTitle: "Artisan Bakery & Coffee Shop Social Ad — Free Template",
    seoDescription: "Promote morning coffee combos, cakes, and fresh pastries with this sunlit artisan bakery square ad template.",
    description: "Warm sunlit cafe photography along the base with crisp cream upper space for bakery offers, cake orders, and morning coffee combos.",
    tags: ["bakery ad", "coffee shop promo", "cafe post", "pastry deal", "instagram food ad"],
  },
  {
    id: "ad-travel-landscape-15",
    title: "Maldives Island Travel & Holiday Banner",
    layout: "landscape",
    flop: true,
    photoWindow: null,
    texts: [
      { key: "title", default: "ESCAPE TO PARADISE", x: 6, y: 18, font: "Playfair Display", size: 54, color: "#FFFFFF", align: "left" },
      { key: "name", default: "5 NIGHTS FROM $699", x: 6, y: 40, font: "Inter", size: 38, color: "#FDE68A", align: "left" },
      { key: "message", default: "Flights, beachfront resort & breakfast included · Flexible dates", x: 6, y: 58, font: "Inter", size: 21, color: "#E6FAF8", align: "left" },
      { key: "date", default: "BOOK YOUR HOLIDAY →", x: 6, y: 76, font: "Inter", size: 19, color: "#FDE68A", align: "left" },
    ],
    alt: "Maldives crystal turquoise ocean and overwater bungalow widescreen travel promotional banner",
    seoTitle: "Travel Agency & Holiday Package Banner — Free 16:9 Template",
    seoDescription: "Advertise tour packages, resorts, and holiday flights with this Maldives turquoise beach 16:9 travel banner template.",
    description: "Real Maldivian lagoon photography blended into a deep ocean-teal text zone for travel agencies, hotels, and vacation deals.",
    tags: ["travel ad", "holiday package", "tour banner", "resort promo", "flight deal"],
  },
  {
    id: "ad-back-to-school-square-16",
    title: "Creative Studio Back-to-School & Art Sale Ad",
    layout: "square",
    photoWindow: null,
    texts: [
      { key: "title", default: "BACK TO SCHOOL", x: 50, y: 16, font: "Playfair Display", size: 54, color: "#FFFFFF", align: "center" },
      { key: "name", default: "30% OFF BUNDLES", x: 50, y: 34, font: "Inter", size: 42, color: "#FDE047", align: "center" },
      { key: "message", default: "Art supplies, notebooks & desk essentials for the new term", x: 50, y: 68, font: "Inter", size: 22, color: "#F1F5F9", align: "center" },
      { key: "date", default: "SHOP ONLINE & IN-STORE", x: 50, y: 82, font: "Inter", size: 20, color: "#FDE047", align: "center" },
    ],
    alt: "Crisp dark studio colored pencils back-to-school and art supplies square promo template",
    seoTitle: "Back to School & Art Supplies Sale Ad — Free Square Template",
    seoDescription: "Promote school supplies, art kits, and creative workshops with this crisp studio colored-pencil square ad template.",
    description: "High-contrast creative stationery photography crafted for back-to-school sales, bookstores, art classes, and student bundles.",
    tags: ["back to school", "stationery sale", "art supplies", "education ad", "square ad"],
  },
  {
    id: "ad-flash-sale-portrait-17",
    title: "Midnight Violet 24-Hour Flash Sale Story",
    layout: "portrait",
    photoWindow: null,
    texts: [
      { key: "title", default: "24H FLASH SALE", x: 50, y: 20, font: "Inter", size: 56, color: "#FFFFFF", align: "center" },
      { key: "name", default: "EXTRA 40% OFF", x: 50, y: 38, font: "Playfair Display", size: 48, color: "#F9D67A", align: "center" },
      { key: "message", default: "Use code FLASH40 at checkout · Ends midnight tonight", x: 50, y: 56, font: "Inter", size: 24, color: "#F1E8FF", align: "center" },
      { key: "date", default: "SHOP NOW BEFORE IT'S GONE", x: 50, y: 76, font: "Inter", size: 21, color: "#F9D67A", align: "center" },
    ],
    alt: "Midnight violet and gold light prisms vertical 24-hour flash sale story template",
    seoTitle: "24-Hour Flash Sale Story Template — Free Vertical Promo",
    seoDescription: "Drive urgent sales on Instagram Stories and WhatsApp Status with this midnight violet and gold flash sale template.",
    description: "High-energy midnight violet and metallic gold vertical poster crafted for 24-hour flash sales, promo codes, and midnight drops.",
    tags: ["flash sale", "story ad", "promo code", "discount poster", "whatsapp status"],
  },
  {
    id: "ad-new-year-sale-landscape-18",
    title: "Charcoal & Champagne Gold New Year Sale Banner",
    layout: "landscape",
    photoWindow: null,
    texts: [
      { key: "title", default: "NEW YEAR SALE", x: 6, y: 18, font: "Playfair Display", size: 60, color: "#F4D484", align: "left" },
      { key: "name", default: "UP TO 60% OFF", x: 6, y: 40, font: "Inter", size: 42, color: "#FFFFFF", align: "left" },
      { key: "message", default: "Start the year fresh with our biggest clearance event", x: 6, y: 58, font: "Inter", size: 21, color: "#E6E4DF", align: "left" },
      { key: "date", default: "SHOP CLEARANCE NOW →", x: 6, y: 76, font: "Inter", size: 19, color: "#F4D484", align: "left" },
    ],
    alt: "Charcoal velvet and golden champagne fireworks New Year clearance web banner",
    seoTitle: "New Year Clearance Sale Web Banner — Free Gold Template",
    seoDescription: "Run January clearance and New Year promotions with this luxury charcoal and champagne gold 16:9 web banner.",
    description: "Sleek charcoal velvet and golden bokeh banner tailored for New Year sales, end-of-season clearance, and January store promos.",
    tags: ["new year sale", "clearance banner", "gold web banner", "january sale", "ecommerce"],
  },
  {
    id: "ad-skincare-product-square-19",
    title: "Sage Botanical Skincare Product Showcase Ad",
    layout: "square",
    photoWindow: { x: 22, y: 20, width: 56, height: 50, radius: 8, shape: "rounded-rect" },
    texts: [
      { key: "title", default: "PURE BOTANICAL GLOW", x: 50, y: 6, font: "Playfair Display", size: 44, color: "#1C352D", align: "center" },
      { key: "name", default: "Vitamin C Radiance Serum", x: 50, y: 74, font: "Playfair Display", size: 34, color: "#1C352D", align: "center" },
      { key: "message", default: "100% vegan · Dermatologist tested · Free sample included", x: 50, y: 83, font: "Inter", size: 21, color: "#3B574E", align: "center" },
      { key: "date", default: "SHOP SKINCARE · 15% OFF FIRST ORDER", x: 50, y: 92, font: "Inter", size: 19, color: "#0F6B62", align: "center" },
    ],
    alt: "Soft sage green and pearl studio skincare product showcase square ad with photo window",
    seoTitle: "Skincare & Cosmetics Product Ad Template — Free Square Banner",
    seoDescription: "Showcase serums, perfumes, and organic skincare in this serene sage botanical product ad template.",
    description: "Calm sage-green and glass-refraction studio ad template with a rounded center window to drop in your skincare or cosmetics photo.",
    tags: ["skincare ad", "cosmetics promo", "product showcase", "perfume ad", "organic beauty"],
  },
  {
    id: "ad-sneaker-drop-portrait-20",
    title: "Midnight Chronograph Watch Drop Poster",
    layout: "portrait",
    photoWindow: null,
    texts: [
      { key: "title", default: "LIMITED DROP", x: 50, y: 7, font: "Inter", size: 54, color: "#FFFFFF", align: "center" },
      { key: "name", default: "CHRONOGRAPH SERIES '26", x: 50, y: 17, font: "Inter", size: 32, color: "#F59E0B", align: "center" },
      { key: "message", default: "Water-resistant matte steel · 2-year international warranty", x: 50, y: 78, font: "Inter", size: 22, color: "#E5E7EB", align: "center" },
      { key: "date", default: "PRE-ORDER LIVE NOW →", x: 50, y: 88, font: "Inter", size: 21, color: "#F59E0B", align: "center" },
    ],
    alt: "Dark obsidian luxury tactical wristwatch collection drop vertical promo poster",
    seoTitle: "Luxury Watch & Accessories Drop Poster — Free Story Template",
    seoDescription: "Launch watches, men's accessories, and limited product drops with this moody dark studio vertical promo poster.",
    description: "Crisp dark-studio watch display poster crafted for timepiece launches, men's accessories, and limited-edition Instagram Stories.",
    tags: ["watch ad", "limited drop", "accessories promo", "product poster", "ecommerce story"],
  },
];

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  await mkdir(SAMPLES_DIR, { recursive: true });

  // Save luxury studio perfume sample photo for ad-banner-maker photo-window previews
  await sharp(path.join(SRC_DIR, "sample-product-ad.jpg"))
    .resize(720, 720, { fit: "cover", position: "center" })
    .webp({ quality: 86 })
    .toFile(path.join(SAMPLES_DIR, "product-ad.webp"));
  console.log("saved public/samples/product-ad.webp");

  const builtEntries = [];
  for (const tpl of AD_TEMPLATES) {
    const { width, height } = DIMS[tpl.layout];
    const srcPath = path.join(SRC_DIR, `${tpl.id}.jpg`);
    const bgDest = path.join(OUT_DIR, `${tpl.id}.webp`);

    let pipe = sharp(srcPath).resize(width, height, { fit: "cover", position: "center" });
    if (tpl.flop) pipe = pipe.flop();

    const scrim = scrimSvg(tpl.id, width, height);
    if (scrim) {
      pipe = pipe.composite([{ input: scrim, blend: "over" }]);
    }

    const bgWebp = await pipe.webp({ quality: 86 }).toBuffer();
    await writeFile(bgDest, bgWebp);

    if (tpl.photoWindow) {
      const ovDest = path.join(OUT_DIR, `${tpl.id}-overlay.webp`);
      const ovWebp = await punchOverlay(bgWebp, width, height, tpl.photoWindow);
      await writeFile(ovDest, ovWebp);
    }

    builtEntries.push({
      id: tpl.id,
      occasion: "Ads & Banners",
      category: "ad-banner-maker",
      title: tpl.title,
      layout: tpl.layout,
      isPremium: false,
      background: `/templates/ad-banner-maker/${tpl.id}.webp`,
      width,
      height,
      texts: tpl.texts,
      photo: { x: 50, y: 45, width: 64, height: 48, shape: "rounded" },
      photoWindow: tpl.photoWindow,
      alt: tpl.alt,
      seoTitle: tpl.seoTitle,
      seoDescription: tpl.seoDescription,
      description: tpl.description,
      tags: tpl.tags,
    });
    console.log(`built ${tpl.id} (${width}x${height}${tpl.photoWindow ? " + overlay" : ""})`);
  }

  const catalog = JSON.parse(await readFile(CATALOG_PATH, "utf8"));
  const others = catalog.filter((t) => t.category !== "ad-banner-maker");
  const nextCatalog = [...others, ...builtEntries];
  await writeFile(CATALOG_PATH, JSON.stringify(nextCatalog));
  console.log(
    `updated templates-catalog.json: ${others.length} cards + ${builtEntries.length} studio ad banners = ${nextCatalog.length} total`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
