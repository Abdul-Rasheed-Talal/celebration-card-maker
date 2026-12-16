/**
 * Sanity integration tests (node scripts/sanity.test.mjs).
 * Pure merge tests + end-to-end fetch against a local mock Sanity API.
 * No network, no real Sanity project needed.
 */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, mkdir, readFile, writeFile, stat } from "node:fs/promises";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { mergeSanityContent } from "./lib/sanity-merge.mjs";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
let passed = 0;
function ok(name, fn) {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      passed += 1;
      console.log(`  ✓ ${name}`);
    });
}

/* ---------- fixtures ---------- */

const localCategories = [
  {
    slug: "birthday-cards", name: "Birthday Cards", event: "Birthday",
    title: "Old title", description: "d", intro: "i", ideas: "x",
    faqs: [["q", "a"]],
  },
];
const localTemplates = [
  {
    id: "birthday-old-01", occasion: "Birthday", category: "birthday-cards",
    title: "Old", layout: "portrait", isPremium: false,
    background: "/templates/birthday-cards/birthday-old-01.webp",
    width: 900, height: 1200,
    texts: [{ key: "title", default: "Hi", x: 50, y: 10, font: "Inter", size: 40, color: "#fff", align: "center" }],
    photo: { x: 50, y: 42, width: 64, height: 48, shape: "rounded" },
    photoWindow: null, alt: "old",
  },
];
const sanityCategory = (over = {}) => ({
  _id: "category-birthday-cards", slug: "birthday-cards", name: "Birthday Cards",
  event: "Birthday", title: "New title from Sanity", description: "d2", intro: "i2",
  ideas: "x2", faqs: [{ question: "q2", answer: "a2" }], ...over,
});
const sanityTemplate = (over = {}) => ({
  _id: "template-x", slug: "birthday-new-01", title: "New One",
  categorySlug: "birthday-cards", layout: "square", isPremium: false,
  backgroundUrl: "https://cdn.example/bg.webp", backgroundWidth: 1080, backgroundHeight: 1080,
  texts: [{ key: "title", default: "Yo", x: 50, y: 20, font: "Inter", size: 48, color: "#000000", align: "center" }],
  photo: null, photoWindow: { x: 10, y: 10, width: 80, height: 60, shape: "arch" },
  alt: "new template", ...over,
});
const bgPath = (doc) => `/templates/${doc.categorySlug}/${doc.slug}.webp`;

/* ---------- merge unit tests ---------- */

await ok("replace by slug/id, append new, inherit occasion, default photo", () => {
  const merged = mergeSanityContent({
    localCategories, localTemplates,
    sanityCategories: [sanityCategory()],
    sanityTemplates: [
      sanityTemplate({ slug: "birthday-old-01", title: "Replaced" }),
      sanityTemplate(),
    ],
    backgroundPathFor: bgPath,
  });
  assert.equal(merged.categories.length, 1);
  assert.equal(merged.categories[0].title, "New title from Sanity");
  assert.deepEqual(merged.categories[0].faqs, [["q2", "a2"]]);
  assert.equal(merged.templates.length, 2);
  assert.equal(merged.templates[0].title, "Replaced");
  const added = merged.templates[1];
  assert.equal(added.id, "birthday-new-01");
  assert.equal(added.occasion, "Birthday");
  assert.equal(added.background, "/templates/birthday-cards/birthday-new-01.webp");
  assert.equal(added.width, 1080);
  assert.deepEqual(added.photo, { x: 50, y: 42, width: 64, height: 48, shape: "rounded" });
  assert.equal(added.photoWindow.shape, "arch");
  assert.equal(merged.stats.newTemplates, 1);
});

await ok("new category appended; template can reference it", () => {
  const merged = mergeSanityContent({
    localCategories, localTemplates,
    sanityCategories: [sanityCategory({ slug: "quaid-day-cards", name: "Quaid Day Cards", event: "Quaid-e-Azam Day" })],
    sanityTemplates: [sanityTemplate({ slug: "quaid-01", categorySlug: "quaid-day-cards" })],
    backgroundPathFor: bgPath,
  });
  assert.equal(merged.categories.length, 2);
  assert.equal(merged.templates.at(-1).occasion, "Quaid-e-Azam Day");
});

await ok("invalid content throws listing every problem", () => {
  assert.throws(
    () =>
      mergeSanityContent({
        localCategories, localTemplates,
        sanityCategories: [sanityCategory({ slug: "Bad Slug!", faqs: [] })],
        sanityTemplates: [sanityTemplate({ categorySlug: "nope-cards", texts: [] })],
        backgroundPathFor: bgPath,
      }),
    (err) =>
      /slug must match/.test(err.message) &&
      /at least one FAQ/.test(err.message) &&
      /does not exist/.test(err.message) &&
      /at least one text line/.test(err.message),
  );
});

await ok("empty Sanity = local content untouched", () => {
  const merged = mergeSanityContent({
    localCategories, localTemplates,
    sanityCategories: [], sanityTemplates: [], backgroundPathFor: bgPath,
  });
  assert.deepEqual(merged.categories, localCategories);
  assert.deepEqual(merged.templates, localTemplates);
});

/* ---------- end-to-end fetch against mock API ---------- */

function runFetch(cwd, env) {
  return new Promise((resolve) => {
    const child = spawn("node", [path.join(ROOT, "scripts/fetch-sanity.mjs")], {
      cwd, env: { ...process.env, ...env },
    });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    child.on("close", (code) => resolve({ code, out }));
  });
}

async function fixtureDir() {
  const dir = await mkdtemp(path.join(os.tmpdir(), "qc-sanity-"));
  await mkdir(path.join(dir, "data/content"), { recursive: true });
  await mkdir(path.join(dir, "public"), { recursive: true });
  await writeFile(path.join(dir, "data/content/categories.json"), JSON.stringify(localCategories, null, 2));
  await writeFile(path.join(dir, "data/templates-catalog.json"), JSON.stringify(localTemplates));
  return dir;
}

await ok("inert without env: exit 0, files untouched", async () => {
  const dir = await fixtureDir();
  const before = await readFile(path.join(dir, "data/templates-catalog.json"), "utf8");
  const { code, out } = await runFetch(dir, { SANITY_PROJECT_ID: "", SANITY_DATASET: "" });
  assert.equal(code, 0, out);
  assert.match(out, /skipping/);
  assert.equal(await readFile(path.join(dir, "data/templates-catalog.json"), "utf8"), before);
});

await ok("configured: merges docs and downloads background + overlay", async () => {
  const dir = await fixtureDir();
  const server = http.createServer((req, res) => {
    if (req.url.startsWith("/v2024-10-01/data/query/production")) {
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({
        result: {
          categories: [sanityCategory()],
          templates: [sanityTemplate({
            backgroundUrl: `http://127.0.0.1:${server.address().port}/img/bg.webp`,
            overlayUrl: `http://127.0.0.1:${server.address().port}/img/ov.webp`,
          })],
        },
      }));
    } else if (req.url.startsWith("/img/")) {
      res.end(Buffer.from("fake-webp-bytes"));
    } else {
      res.statusCode = 404; res.end("nope");
    }
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  try {
    const { code, out } = await runFetch(dir, {
      SANITY_PROJECT_ID: "testproj", SANITY_DATASET: "production",
      SANITY_API_BASE_URL: `http://127.0.0.1:${server.address().port}`,
    });
    assert.equal(code, 0, out);
    const catalog = JSON.parse(await readFile(path.join(dir, "data/templates-catalog.json"), "utf8"));
    assert.equal(catalog.length, 2);
    assert.equal(catalog[1].background, "/templates/birthday-cards/birthday-new-01.webp");
    const cats = JSON.parse(await readFile(path.join(dir, "data/content/categories.json"), "utf8"));
    assert.equal(cats[0].title, "New title from Sanity");
    assert.ok(await stat(path.join(dir, "public/templates/birthday-cards/birthday-new-01.webp")));
    assert.ok(await stat(path.join(dir, "public/templates/birthday-cards/birthday-new-01-overlay.webp")));
  } finally {
    server.close();
  }
});

await ok("configured but API down: fails loudly, files untouched", async () => {
  const dir = await fixtureDir();
  const before = await readFile(path.join(dir, "data/templates-catalog.json"), "utf8");
  const { code, out } = await runFetch(dir, {
    SANITY_PROJECT_ID: "testproj", SANITY_DATASET: "production",
    SANITY_API_BASE_URL: "http://127.0.0.1:1",
  });
  assert.equal(code, 1, out);
  assert.match(out, /BUILD FAILED/);
  assert.equal(await readFile(path.join(dir, "data/templates-catalog.json"), "utf8"), before);
});

await ok("PNG upload auto-converts to WebP, auto-cuts photoWindow overlay, and preserves SEO/tags", async () => {
  const dir = await fixtureDir();
  const samplePng = await sharp({
    create: { width: 300, height: 400, channels: 3, background: { r: 220, g: 180, b: 140 } },
  })
    .png()
    .toBuffer();

  const server = http.createServer((req, res) => {
    if (req.url.startsWith("/v2024-10-01/data/query/production")) {
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({
        result: {
          categories: [sanityCategory()],
          templates: [sanityTemplate({
            slug: "birthday-png-upload-01",
            title: "Gold Balloons PNG Card",
            alt: "",
            seoTitle: "Gold Balloons Birthday Card — Free Custom Template",
            seoDescription: "Edit our Gold Balloons birthday card online and download HD free.",
            description: "Festive gold balloon design made for milestone birthdays.",
            tags: ["gold balloons", "birthday", "Gold Balloons", "whatsapp"],
            backgroundUrl: `http://127.0.0.1:${server.address().port}/img/card.png`,
            backgroundWidth: 300,
            backgroundHeight: 400,
            photoWindow: { x: 20, y: 20, width: 60, height: 50, radius: 8, shape: "rounded-rect" },
          })],
        },
      }));
    } else if (req.url === "/img/card.png") {
      res.setHeader("content-type", "image/png");
      res.end(samplePng);
    } else {
      res.statusCode = 404;
      res.end("nope");
    }
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  try {
    const { code, out } = await runFetch(dir, {
      SANITY_PROJECT_ID: "testproj",
      SANITY_DATASET: "production",
      SANITY_API_BASE_URL: `http://127.0.0.1:${server.address().port}`,
    });
    assert.equal(code, 0, out);
    const catalog = JSON.parse(await readFile(path.join(dir, "data/templates-catalog.json"), "utf8"));
    const added = catalog.find((t) => t.id === "birthday-png-upload-01");
    assert.ok(added, "added template missing");
    assert.equal(added.background, "/templates/birthday-cards/birthday-png-upload-01.webp");
    assert.equal(added.alt, "Gold Balloons PNG Card");
    assert.equal(added.seoTitle, "Gold Balloons Birthday Card — Free Custom Template");
    assert.equal(added.seoDescription, "Edit our Gold Balloons birthday card online and download HD free.");
    assert.equal(added.description, "Festive gold balloon design made for milestone birthdays.");
    assert.deepEqual(added.tags, ["gold balloons", "birthday", "whatsapp"]);

    const bgBytes = await readFile(path.join(dir, "public/templates/birthday-cards/birthday-png-upload-01.webp"));
    assert.equal(bgBytes.toString("ascii", 0, 4), "RIFF");
    assert.equal(bgBytes.toString("ascii", 8, 12), "WEBP");

    const ovBytes = await readFile(path.join(dir, "public/templates/birthday-cards/birthday-png-upload-01-overlay.webp"));
    const { data, info } = await sharp(ovBytes).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const cornerAlpha = data[3];
    const centerIdx = (Math.floor(info.height * 0.45) * info.width + Math.floor(info.width * 0.5)) * 4 + 3;
    assert.equal(cornerAlpha, 255, "overlay corner should be opaque");
    assert.equal(data[centerIdx], 0, "overlay photoWindow center should be transparent");
  } finally {
    server.close();
  }
});

console.log(`\nsanity tests: ${passed}/${passed} passed`);
