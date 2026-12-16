/**
 * Seed ALL local categories and templates into Sanity using the active
 * Sanity CLI login session (no manual API token required!).
 *
 * Run from studio/:
 *   npx sanity exec scripts/seed-with-cli.mjs --with-user-token
 *
 * Safe to re-run: queries existing template IDs first and skips already-seeded
 * templates (so interrupted runs resume right where they left off).
 */
import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getCliClient } from "sanity/cli";

const STUDIO_DIR = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ROOT = path.dirname(STUDIO_DIR);
const CONCURRENCY = 6;

const client = getCliClient({ apiVersion: "2024-10-01" });

function categoryDoc(c) {
  return {
    _id: `category-${c.slug}`,
    _type: "category",
    slug: { _type: "slug", current: c.slug },
    name: c.name,
    event: c.event,
    title: c.title,
    description: c.description,
    intro: c.intro,
    ideas: c.ideas,
    faqs: c.faqs.map(([question, answer], i) => ({
      _key: `faq-${i}`,
      _type: "faq",
      question,
      answer,
    })),
  };
}

function imageRef(assetId) {
  return assetId
    ? { _type: "image", asset: { _type: "reference", _ref: assetId } }
    : undefined;
}

function templateDoc(t, backgroundAssetId, overlayAssetId) {
  const doc = {
    _id: `template-${t.id}`,
    _type: "template",
    slug: { _type: "slug", current: t.id },
    title: t.title,
    category: { _type: "reference", _ref: `category-${t.category}` },
    occasion: t.occasion,
    layout: t.layout ?? "portrait",
    isPremium: t.isPremium === true,
    isInvitation: t.isInvitation === true,
    alt: t.alt || t.title,
    texts: t.texts.map((x, i) => ({ _key: `text-${i}`, _type: "cardText", ...x })),
    photo: t.photo ?? undefined,
    photoWindow: t.photoWindow ?? undefined,
  };
  if (t.seoTitle) doc.seoTitle = t.seoTitle;
  if (t.seoDescription) doc.seoDescription = t.seoDescription;
  if (t.description) doc.description = t.description;
  if (Array.isArray(t.tags) && t.tags.length > 0) doc.tags = t.tags;
  const bg = imageRef(backgroundAssetId);
  if (bg) doc.background = bg;
  const ov = imageRef(overlayAssetId);
  if (ov) doc.overlay = ov;
  return doc;
}

async function withRetry(fn, label, attempts = 3) {
  let lastErr;
  for (let i = 0; i < attempts; i += 1) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (i + 1 < attempts) {
        const waitMs = 1000 * (i + 1);
        console.warn(`[seed] retrying ${label} in ${waitMs}ms (${err.message})`);
        await new Promise((r) => setTimeout(r, waitMs));
      }
    }
  }
  throw lastErr;
}

async function uploadImage(localPath) {
  const filename = path.basename(localPath);
  const asset = await withRetry(
    () =>
      client.assets.upload("image", createReadStream(localPath), {
        filename,
        contentType: "image/webp",
      }),
    filename,
  );
  return asset._id;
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
  const categories = JSON.parse(
    await readFile(path.join(ROOT, "data", "content", "categories.json"), "utf8"),
  );
  const allTemplates = JSON.parse(
    await readFile(path.join(ROOT, "data", "templates-catalog.json"), "utf8"),
  );

  const forceCat = process.env.SEED_FORCE_CATEGORY?.trim();

  // Check which templates already exist in Sanity (with a background image) so we skip them
  const existingIds = new Set(
    await client.fetch(`*[_type == "template" && defined(background.asset)]._id`),
  );

  const missing = [];
  for (const t of allTemplates) {
    if (forceCat && t.category !== forceCat) continue;
    if (!forceCat && existingIds.has(`template-${t.id}`)) continue;
    const bgPath = path.join(ROOT, "public", t.background.replace(/^[/\\]/, ""));
    if (!(await stat(bgPath).catch(() => null))) {
      console.warn(`[seed] skipping ${t.id}: missing local file ${bgPath}`);
      continue;
    }
    missing.push({ t, bgPath });
  }

  console.log(
    `[seed] Sanity already has ${existingIds.size} templates. Seeding ${missing.length} remaining templates (across ${categories.length} categories)…`,
  );

  // Ensure all categories are up to date
  let catTx = client.transaction();
  for (const c of categories) catTx = catTx.createOrReplace(categoryDoc(c));
  await withRetry(() => catTx.commit(), "categories");
  console.log(`[seed] categories synced: ${categories.length}`);

  if (missing.length === 0) {
    console.log("[seed] All templates are already in Sanity! Nothing to upload.");
    return;
  }

  let completed = 0;
  let uploadedImages = 0;
  const pendingDocs = [];

  async function flushBatch(force = false) {
    if (!force && pendingDocs.length < 25) return;
    if (pendingDocs.length === 0) return;
    const batch = pendingDocs.splice(0, pendingDocs.length);
    let tx = client.transaction();
    for (const doc of batch) tx = tx.createOrReplace(doc);
    await withRetry(() => tx.commit(), `batch of ${batch.length} templates`);
  }

  await runPool(missing, CONCURRENCY, async ({ t, bgPath }) => {
    const bgId = await uploadImage(bgPath);
    uploadedImages += 1;

    let overlayId = null;
    const overlayPath = bgPath.replace(/\.[^./]+$/, "-overlay.webp");
    if (await stat(overlayPath).catch(() => null)) {
      overlayId = await uploadImage(overlayPath);
      uploadedImages += 1;
    }

    pendingDocs.push(templateDoc(t, bgId, overlayId));
    completed += 1;

    if (pendingDocs.length >= 25) {
      await flushBatch();
    }
    if (completed % 25 === 0 || completed === missing.length) {
      console.log(
        `[seed] progress: ${completed}/${missing.length} templates (${uploadedImages} images uploaded)`,
      );
    }
  });

  await flushBatch(true);
  console.log(
    `[seed] DONE! Seeded ${completed} templates and ${uploadedImages} images. Total in Sanity: ${existingIds.size + completed}.`,
  );
}

main().catch((err) => {
  console.error("[seed] FAILED:", err);
  process.exit(1);
});
