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

console.log(`\nsanity tests: ${passed}/${passed} passed`);
