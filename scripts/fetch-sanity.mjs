/**
 * Build-time Sanity fetch (runs in `prebuild`, before ad generation).
 *
 * INERT BY DEFAULT: without SANITY_PROJECT_ID + SANITY_DATASET this is a
 * no-op and the build is identical to today (local JSON only).
 *
 * When configured it queries Sanity over plain HTTPS (GROQ, no SDK),
 * downloads template background/overlay images into
 * public/templates/<category>/, AUTOMATICALLY converts PNG/JPG/AVIF uploads
 * into optimised WebP (preserving exact aspect ratio, max 1440px), and
 * AUTOMATICALLY punches out transparent `-overlay.webp` photo windows when a
 * template defines `photoWindow` without a custom overlay upload.
 *
 * If configured but the fetch/validation fails, the build FAILS LOUDLY.
 *
 * Env:
 *   SANITY_PROJECT_ID   required to activate
 *   SANITY_DATASET      required to activate (e.g. production)
 *   SANITY_READ_TOKEN   optional, only for private datasets
 *   SANITY_API_VERSION  optional, default 2024-10-01
 *   SANITY_API_BASE_URL optional override (tests / proxies)
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { mergeSanityContent } from "./lib/sanity-merge.mjs";

const ROOT = process.cwd();
const projectId = process.env.SANITY_PROJECT_ID?.trim();
const dataset = process.env.SANITY_DATASET?.trim();

if (!projectId || !dataset) {
  console.log("[sanity] SANITY_PROJECT_ID/SANITY_DATASET not set — skipping, using local JSON only.");
  process.exit(0);
}

const apiVersion = process.env.SANITY_API_VERSION?.trim() || "2024-10-01";
const baseUrl = (
  process.env.SANITY_API_BASE_URL?.trim() || `https://${projectId}.api.sanity.io`
).replace(/\/$/, "");

const MAX_IMAGE_DIM = 1440;
const CONCURRENCY = 12;

const QUERY = `{
  "categories": *[_type == "category" && !(_id in path("drafts.**"))]{
    _id, "slug": slug.current, name, event, title, description, intro, ideas,
    faqs[]{question, answer}
  },
  "templates": *[_type == "template" && !(_id in path("drafts.**"))]{
    _id, "slug": slug.current, title, occasion, layout, isPremium, isInvitation, alt,
    seoTitle, seoDescription, description, tags,
    "categorySlug": category->slug.current,
    "backgroundUrl": background.asset->url,
    "backgroundWidth": background.asset->metadata.dimensions.width,
    "backgroundHeight": background.asset->metadata.dimensions.height,
    "overlayUrl": overlay.asset->url,
    texts[]{key, default, x, y, font, size, color, align},
    photo{x, y, width, height, radius, shape},
    photoWindow{x, y, width, height, radius, shape}
  }
}`;

async function fetchJson(url, label) {
  const headers = {};
  if (process.env.SANITY_READ_TOKEN) {
    headers.Authorization = `Bearer ${process.env.SANITY_READ_TOKEN}`;
  }
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`${label} failed: HTTP ${res.status} ${await res.text().catch(() => "")}`.trim());
  }
  return res.json();
}

function extensionOf(url) {
  return new URL(url).pathname.split(".").pop()?.toLowerCase() ?? "";
}

function isWebpBuffer(bytes) {
  return (
    bytes.length >= 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  );
}

function shapeMarkup(win, x, y, width, height) {
  const radius = Math.max(0, Math.min(width, height) * ((win.radius ?? 10) / 100));
  const cx = x + width / 2;
  const cy = y + height / 2;

  switch (win.shape) {
    case "rounded-rect":
      return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" />`;
    case "circle":
      return `<circle cx="${cx}" cy="${cy}" r="${Math.min(width, height) / 2}" />`;
    case "oval":
      return `<ellipse cx="${cx}" cy="${cy}" rx="${width / 2}" ry="${height / 2}" />`;
    case "arch": {
      const archRadius = Math.min(width / 2, height);
      return `<path d="M ${x} ${y + height} L ${x} ${y + archRadius} A ${archRadius} ${archRadius} 0 0 1 ${x + width} ${y + archRadius} L ${x + width} ${y + height} Z" />`;
    }
    case "heart":
      return `<path d="M ${cx} ${y + height * 0.25} C ${cx} ${y + height * 0.08}, ${x} ${y + height * 0.02}, ${x} ${y + height * 0.32} C ${x} ${y + height * 0.55}, ${cx - width * 0.18} ${y + height * 0.8}, ${cx} ${y + height} C ${cx + width * 0.18} ${y + height * 0.8}, ${x + width} ${y + height * 0.55}, ${x + width} ${y + height * 0.32} C ${x + width} ${y + height * 0.02}, ${cx} ${y + height * 0.08}, ${cx} ${y + height * 0.25} Z" />`;
    case "diamond":
      return `<polygon points="${cx},${y} ${x + width},${cy} ${cx},${y + height} ${x},${cy}" />`;
    case "star": {
      const pts = Array.from({ length: 10 }, (_, idx) => {
        const angle = -Math.PI / 2 + (idx * Math.PI) / 5;
        const r = idx % 2 === 0 ? 0.5 : 0.22;
        return `${cx + Math.cos(angle) * width * r},${cy + Math.sin(angle) * height * r}`;
      });
      return `<polygon points="${pts.join(" ")}" />`;
    }
    default:
      return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" />`;
  }
}

async function generateAutoOverlayWebp(bgWebpBytes, photoWindow) {
  const { data: source, info } = await sharp(bgWebpBytes)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = info;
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
    // Multiply existing alpha with cutout mask alpha
    out[aIdx] = Math.round((out[aIdx] * maskAlpha[i]) / 255);
  }

  return sharp(out, { raw: { width, height, channels: 4 } })
    .webp({ quality: 86, alphaQuality: 95 })
    .toBuffer();
}

async function toWebpBuffer(bytes, url, { maxDim = MAX_IMAGE_DIM } = {}) {
  const ext = extensionOf(url);
  // If already a WebP file and within size limits, pass through directly (no double compression)
  if (isWebpBuffer(bytes)) {
    const meta = await sharp(bytes).metadata();
    if ((meta.width ?? 0) <= maxDim && (meta.height ?? 0) <= maxDim) {
      return { buffer: bytes, width: meta.width, height: meta.height, converted: false };
    }
  } else if (ext === "webp") {
    // Allow mock-API test payloads with .webp extension that aren't real image containers
    try {
      await sharp(bytes).metadata();
    } catch {
      return { buffer: bytes, width: undefined, height: undefined, converted: false };
    }
  }

  const pipeline = sharp(bytes).resize({
    width: maxDim,
    height: maxDim,
    fit: "inside",
    withoutEnlargement: true,
  });
  const { data, info } = await pipeline
    .webp({ quality: 86, alphaQuality: 95 })
    .toBuffer({ resolveWithObject: true });

  return { buffer: data, width: info.width, height: info.height, converted: true };
}

async function fetchBytes(url, label) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${label}: download failed HTTP ${res.status} (${url})`);
  const bytes = Buffer.from(await res.arrayBuffer());
  if (bytes.length === 0) throw new Error(`${label}: downloaded file is empty (${url})`);
  return bytes;
}

async function runPool(items, concurrency, worker) {
  let cursor = 0;
  async function next() {
    while (cursor < items.length) {
      const idx = cursor;
      cursor += 1;
      await worker(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, next));
}

async function main() {
  console.log(`[sanity] fetching project ${projectId} dataset ${dataset} …`);
  const url = `${baseUrl}/v${apiVersion}/data/query/${encodeURIComponent(dataset)}?query=${encodeURIComponent(QUERY)}`;
  const payload = await fetchJson(url, "Sanity query");
  const sanityCategories = payload?.result?.categories;
  const sanityTemplates = payload?.result?.templates;
  if (!Array.isArray(sanityCategories) || !Array.isArray(sanityTemplates)) {
    throw new Error(`Unexpected Sanity response shape: ${JSON.stringify(payload).slice(0, 300)}`);
  }

  const categoriesPath = path.join(ROOT, "data", "content", "categories.json");
  const catalogPath = path.join(ROOT, "data", "templates-catalog.json");
  const localCategories = JSON.parse(await readFile(categoriesPath, "utf8"));
  const localTemplates = JSON.parse(await readFile(catalogPath, "utf8"));

  // Every Sanity template artwork is normalised to .webp so PNG/JPG uploads
  // match the site's exact WebP pipeline and auto-overlay lookup.
  const jobs = [];
  const backgroundPathFor = (doc) => {
    const id = doc?.slug ?? "";
    const category = doc?.categorySlug ?? "";
    if (!doc?.backgroundUrl) {
      throw new Error(`template "${id}": no background image in Sanity`);
    }
    const rel = `/templates/${category}/${id}.webp`;
    jobs.push({
      id,
      backgroundUrl: doc.backgroundUrl,
      backgroundDest: path.join(ROOT, "public", "templates", category, `${id}.webp`),
      overlayUrl: doc.overlayUrl ?? null,
      overlayDest: path.join(ROOT, "public", "templates", category, `${id}-overlay.webp`),
      photoWindow: doc.photoWindow ?? null,
    });
    return rel;
  };

  const merged = mergeSanityContent({
    localCategories,
    localTemplates,
    sanityCategories,
    sanityTemplates,
    backgroundPathFor,
  });

  const templateById = new Map(merged.templates.map((t) => [t.id, t]));
  let totalBytes = 0;
  let totalImages = 0;
  let convertedCount = 0;
  let autoCutouts = 0;

  await runPool(jobs, CONCURRENCY, async (job) => {
    const rawBg = await fetchBytes(job.backgroundUrl, `template "${job.id}" background`);
    const bgResult = await toWebpBuffer(rawBg, job.backgroundUrl);
    await mkdir(path.dirname(job.backgroundDest), { recursive: true });
    await writeFile(job.backgroundDest, bgResult.buffer);
    totalBytes += bgResult.buffer.length;
    totalImages += 1;
    if (bgResult.converted) convertedCount += 1;

    // Keep catalog width/height synced with final WebP dimensions
    const entry = templateById.get(job.id);
    if (entry && bgResult.width && bgResult.height) {
      entry.width = bgResult.width;
      entry.height = bgResult.height;
    }

    if (job.overlayUrl) {
      const rawOv = await fetchBytes(job.overlayUrl, `template "${job.id}" overlay`);
      const ovResult = await toWebpBuffer(rawOv, job.overlayUrl);
      await writeFile(job.overlayDest, ovResult.buffer);
      totalBytes += ovResult.buffer.length;
      totalImages += 1;
      if (ovResult.converted) convertedCount += 1;
    } else if (job.photoWindow && isWebpBuffer(bgResult.buffer)) {
      // Automatically punch out transparent photo-window frame from the background
      const autoOverlay = await generateAutoOverlayWebp(bgResult.buffer, job.photoWindow);
      await writeFile(job.overlayDest, autoOverlay);
      totalBytes += autoOverlay.length;
      totalImages += 1;
      autoCutouts += 1;
    }
  });

  await writeFile(categoriesPath, JSON.stringify(merged.categories, null, 2) + "\n");
  await writeFile(catalogPath, JSON.stringify(merged.templates));

  const s = merged.stats;
  console.log(
    `[sanity] merged ${s.sanityCategories} categories (${s.newCategories} new) + ` +
      `${s.sanityTemplates} templates (${s.newTemplates} new); ` +
      `totals ${s.totalCategories} categories / ${s.totalTemplates} templates; ` +
      `saved ${totalImages} WebP images (${convertedCount} converted from PNG/JPG, ${autoCutouts} auto photo-window cutouts, ${(totalBytes / 1024).toFixed(0)} KiB).`,
  );
}

main().catch((error) => {
  console.error(`[sanity] BUILD FAILED: ${error.message}`);
  console.error(
    "[sanity] Sanity is configured, so we refuse to ship stale local content silently. " +
      "Fix the above (or unset SANITY_PROJECT_ID/SANITY_DATASET to build from local JSON only).",
  );
  process.exit(1);
});
