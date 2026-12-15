/**
 * Build-time Sanity fetch (runs in `prebuild`, before ad generation).
 *
 * INERT BY DEFAULT: without SANITY_PROJECT_ID + SANITY_DATASET this is a
 * no-op and the build is identical to today (local JSON only).
 *
 * When configured it queries Sanity over plain HTTPS (GROQ, no SDK),
 * downloads template background/overlay images into
 * public/templates/<category>/, and merges the documents over the local
 * JSON by slug/id (local JSON stays the base/fallback).
 *
 * If configured but the fetch/validation fails, the build FAILS LOUDLY.
 * Why: silently falling back would deploy a site missing the templates
 * the team just published in Studio, with nobody noticing. A red build
 * keeps the previous deploy live and tells us exactly what broke.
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

const QUERY = `{
  "categories": *[_type == "category" && !(_id in path("drafts.**"))]{
    _id, "slug": slug.current, name, event, title, description, intro, ideas,
    faqs[]{question, answer}
  },
  "templates": *[_type == "template" && !(_id in path("drafts.**"))]{
    _id, "slug": slug.current, title, occasion, layout, isPremium, isInvitation, alt,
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

function extensionOf(url, fallback = "webp") {
  const ext = new URL(url).pathname.split(".").pop()?.toLowerCase();
  return ["webp", "png", "jpg", "jpeg", "avif"].includes(ext) ? ext : fallback;
}

async function download(url, destPath, label) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${label}: download failed HTTP ${res.status} (${url})`);
  const bytes = Buffer.from(await res.arrayBuffer());
  if (bytes.length === 0) throw new Error(`${label}: downloaded file is empty (${url})`);
  await mkdir(path.dirname(destPath), { recursive: true });
  await writeFile(destPath, bytes);
  return bytes.length;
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

  // Decide site-local image paths first; merge validates everything
  // before we download or write anything.
  const downloads = [];
  const backgroundPathFor = (doc) => {
    const id = doc?.slug ?? "";
    const category = doc?.categorySlug ?? "";
    if (!doc?.backgroundUrl) {
      throw new Error(`template "${id}": no background image in Sanity`);
    }
    const ext = extensionOf(doc.backgroundUrl);
    const rel = `/templates/${category}/${id}.${ext}`;
    downloads.push({
      url: doc.backgroundUrl,
      dest: path.join(ROOT, "public", "templates", category, `${id}.${ext}`),
      label: `template "${id}" background`,
    });
    if (doc.overlayUrl) {
      // src/lib/photo-window.ts derives the overlay path from the
      // background path by swapping the extension for -overlay.webp.
      downloads.push({
        url: doc.overlayUrl,
        dest: path.join(ROOT, "public", "templates", category, `${id}-overlay.webp`),
        label: `template "${id}" overlay`,
      });
    }
    return rel;
  };

  const merged = mergeSanityContent({
    localCategories,
    localTemplates,
    sanityCategories,
    sanityTemplates,
    backgroundPathFor,
  });

  let bytes = 0;
  for (const d of downloads) bytes += await download(d.url, d.dest, d.label);

  await writeFile(categoriesPath, JSON.stringify(merged.categories, null, 2) + "\n");
  await writeFile(catalogPath, JSON.stringify(merged.templates));

  const s = merged.stats;
  console.log(
    `[sanity] merged ${s.sanityCategories} categories (${s.newCategories} new) + ` +
      `${s.sanityTemplates} templates (${s.newTemplates} new); ` +
      `totals ${s.totalCategories} categories / ${s.totalTemplates} templates; ` +
      `downloaded ${downloads.length} images (${(bytes / 1024).toFixed(0)} KiB).`,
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
