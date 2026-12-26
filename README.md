# QuickCard — Free Personalised Greeting Card Maker

> Repository: `Bytellia/celebration-card-maker` — a Bytellia product, live at [quickcards.bytellia.com](https://quickcards.bytellia.com).

QuickCard is a fast, SEO-optimised, mobile-first greeting card maker built with Next.js App Router, React, TypeScript, and Tailwind CSS. It ships with **105 original, print-studio-grade card templates across 21 occasions** (4 precision photo-frame designs + 1 illustrated no-photo keepsake per occasion), **8 in-depth card wording guides**, full structured data (JSON-LD), and a browser-only card editor where user photos never leave their device.

## Key Features

- **105+ Original Studio Designs (Zero Watermark):** Generated at 900×1200 WebP (~10–25 KB each) with exact-pixel transparent frame overlays and 1080×1440 HD PNG/JPG export.
- **Precision Photo Fitting:** Photos fit directly inside each card's `photoWindow` (`arch`, `circle`, `rounded-rect`), with **Fill Frame / Fit Whole Photo** modes, **Face / Top / Center / Lower** focus presets, smooth drag-to-pan, pinch-to-zoom, 90° rotation, and client-side auto-compression up to 25 MB.
- **Native Mobile Experience:** Sticky bottom tab bar, slide-up occasion sheet, tabbed card studio (`Photo`, `Text`, `Style`, `Wishes`), and Web Share API integration for one-tap WhatsApp / iMessage sharing.
- **SEO & AdSense Ready:** Dynamic `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, `og-image.png` (1200×630), `WebSite` / `SoftwareApplication` / `CollectionPage` / `CreativeWork` / `Article` / `BreadcrumbList` / `FAQPage` JSON-LD, Cookie Consent banner, zero-CLS `AdSlot`, and complete Privacy Policy, Terms of Use, Cookie Policy, and Disclaimer pages.

## Getting Started

### Requirements

- Node.js 20.9+ (Node.js 22 or 24 LTS recommended)
- npm 9+

### Install & Run Locally

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build for Production

```powershell
npm run lint
npm run build
npm start
```

### Regenerate Card Templates & Overlays

To regenerate all 105 WebP backgrounds, alpha-masked overlay PNGs, JSON templates, and `public/og-image.png`:

```powershell
npm run generate:cards
```

## Environment Variables (`.env.local` / Vercel)

| Variable | Purpose | Required? |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Full HTTPS production URL (used for canonical tags, sitemap, robots, JSON-LD). | Yes (Production) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Support email shown on Contact, Privacy, Terms, and Footer. | Recommended |
| `NEXT_PUBLIC_QUICKCARD_WHATSAPP_NUMBER` | Optional QuickCard WhatsApp business number for custom Sorry Page requests (digits with country code). | Optional |
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 measurement ID (`G-XXXXXXXXXX`). | Optional |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Google Search Console meta verification token. | Optional |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | Google AdSense Publisher ID (`ca-pub-xxxxxxxxxxxxxxxx`). Leave blank until approved. | After AdSense approval |
| `NEXT_PUBLIC_ADSENSE_SLOT_HOME` / `_CATEGORY` / `_TEMPLATE` / `_GUIDE` | Individual AdSense ad unit slot IDs (slots stay hidden until configured). | After AdSense approval |

## Deploying to Vercel & Launching for Google Ads

1. Push to GitHub and import the repo in **Vercel** (`npm run build` is detected automatically).
2. Add your custom domain and set `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_CONTACT_EMAIL` in Vercel Environment Variables.
3. Verify your domain in **Google Search Console** (`NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`) and submit `https://yourdomain.com/sitemap.xml`.
4. Once indexed and receiving organic visitors, apply for **Google AdSense**, place your `ads.txt` file in `public/ads.txt`, and add your `NEXT_PUBLIC_ADSENSE_CLIENT` + slot IDs.
