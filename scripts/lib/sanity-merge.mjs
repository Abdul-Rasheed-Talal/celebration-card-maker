/**
 * Pure transform + merge logic for Sanity content (no network, no fs),
 * shared by scripts/fetch-sanity.mjs and scripts/sanity.test.mjs.
 *
 * Local JSON is the base/fallback. Sanity documents merge over it:
 *  - category with an existing slug replaces that category
 *  - template with an existing id replaces that template
 *  - new slugs/ids are appended (sorted by slug/id for stable builds)
 * Anything invalid throws with every problem listed, so a configured
 * build fails loudly instead of silently shipping stale content.
 */

const SLUG_RE = /^[a-z0-9-]+$/;
const LAYOUTS = new Set(["portrait", "square", "landscape"]);
const TEXT_KEYS = new Set(["title", "name", "message", "date", "venue", "rsvp"]);
const LAYOUT_DIMS = {
  portrait: { width: 900, height: 1200 },
  square: { width: 1080, height: 1080 },
  landscape: { width: 1280, height: 720 },
};
export const DEFAULT_PHOTO = { x: 50, y: 42, width: 64, height: 48, shape: "rounded" };

function reqString(problems, label, value) {
  if (typeof value !== "string" || value.trim() === "") {
    problems.push(`${label}: missing or empty`);
    return "";
  }
  return value;
}

function optString(value) {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : undefined;
}

function optTags(value) {
  if (!Array.isArray(value)) return undefined;
  const seen = new Set();
  const out = [];
  for (const item of value) {
    if (typeof item !== "string") continue;
    const cleaned = item.trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
  }
  return out.length > 0 ? out : undefined;
}

function num(problems, label, value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    problems.push(`${label}: must be a number`);
    return 0;
  }
  return value;
}

/** Sanity category doc -> data/content/categories.json entry. */
export function categoryFromSanity(doc, problems) {
  const slug = doc?.slug?.current ?? doc?.slug ?? "";
  const label = `category "${slug || doc?._id || "?"}"`;
  if (!SLUG_RE.test(slug)) problems.push(`${label}: slug must match ${SLUG_RE}`);
  const faqs = Array.isArray(doc?.faqs)
    ? doc.faqs.map((f, i) => [
        reqString(problems, `${label} faqs[${i}].question`, f?.question),
        reqString(problems, `${label} faqs[${i}].answer`, f?.answer),
      ])
    : [];
  if (faqs.length === 0) problems.push(`${label}: at least one FAQ is required`);
  return {
    slug,
    name: reqString(problems, `${label}.name`, doc?.name),
    event: reqString(problems, `${label}.event`, doc?.event),
    title: reqString(problems, `${label}.title`, doc?.title),
    description: reqString(problems, `${label}.description`, doc?.description),
    intro: reqString(problems, `${label}.intro`, doc?.intro),
    ideas: reqString(problems, `${label}.ideas`, doc?.ideas),
    faqs,
  };
}

function areaFromSanity(problems, label, area, { required }) {
  if (!area || typeof area !== "object") {
    if (required) problems.push(`${label}: missing`);
    return null;
  }
  const out = {
    x: num(problems, `${label}.x`, area.x),
    y: num(problems, `${label}.y`, area.y),
    width: num(problems, `${label}.width`, area.width),
    height: num(problems, `${label}.height`, area.height),
  };
  if (typeof area.radius === "number") out.radius = area.radius;
  out.shape = reqString(problems, `${label}.shape`, area.shape);
  return out;
}

/**
 * Sanity template doc -> data/templates-catalog.json entry.
 * `backgroundPath` is the site-local .webp path the image will be saved to.
 */
export function templateFromSanity(doc, { backgroundPath, categoryEvent }, problems) {
  const id = doc?.slug?.current ?? doc?.slug ?? "";
  const label = `template "${id || doc?._id || "?"}"`;
  if (!SLUG_RE.test(id)) problems.push(`${label}: id/slug must match ${SLUG_RE}`);
  const category = reqString(problems, `${label}.category`, doc?.categorySlug);
  const layout = doc?.layout ?? "portrait";
  if (!LAYOUTS.has(layout)) problems.push(`${label}.layout: unknown layout "${layout}"`);
  const dims = LAYOUT_DIMS[layout] ?? LAYOUT_DIMS.portrait;
  const width =
    typeof doc?.backgroundWidth === "number" && doc.backgroundWidth > 0
      ? doc.backgroundWidth
      : dims.width;
  const height =
    typeof doc?.backgroundHeight === "number" && doc.backgroundHeight > 0
      ? doc.backgroundHeight
      : dims.height;

  const texts = Array.isArray(doc?.texts)
    ? doc.texts.map((t, i) => {
        const tl = `${label}.texts[${i}]`;
        if (!TEXT_KEYS.has(t?.key)) problems.push(`${tl}.key: unknown key "${t?.key}"`);
        return {
          key: t?.key ?? "title",
          default: typeof t?.default === "string" ? t.default : "",
          x: num(problems, `${tl}.x`, t?.x),
          y: num(problems, `${tl}.y`, t?.y),
          font: reqString(problems, `${tl}.font`, t?.font),
          size: num(problems, `${tl}.size`, t?.size),
          color: reqString(problems, `${tl}.color`, t?.color),
          align: ["left", "center", "right"].includes(t?.align) ? t.align : "center",
        };
      })
    : [];
  if (texts.length === 0) problems.push(`${label}: at least one text line is required`);

  const photo =
    areaFromSanity(problems, `${label}.photo`, doc?.photo, { required: false }) ??
    { ...DEFAULT_PHOTO };
  const photoWindow = areaFromSanity(problems, `${label}.photoWindow`, doc?.photoWindow, {
    required: false,
  });

  const title = reqString(problems, `${label}.title`, doc?.title);
  const alt = optString(doc?.alt) ?? title;

  const entry = {
    id,
    occasion:
      typeof doc?.occasion === "string" && doc.occasion.trim() !== ""
        ? doc.occasion
        : (categoryEvent ?? ""),
    category,
    title,
    layout,
    isPremium: doc?.isPremium === true,
    background: backgroundPath,
    width,
    height,
    texts,
    photo,
    photoWindow,
    alt,
  };
  if (doc?.isInvitation === true) entry.isInvitation = true;
  const seoTitle = optString(doc?.seoTitle);
  if (seoTitle) entry.seoTitle = seoTitle;
  const seoDescription = optString(doc?.seoDescription);
  if (seoDescription) entry.seoDescription = seoDescription;
  const description = optString(doc?.description);
  if (description) entry.description = description;
  const tags = optTags(doc?.tags);
  if (tags) entry.tags = tags;

  if (!entry.occasion) problems.push(`${label}.occasion: empty and category has no event label`);
  return entry;
}

/**
 * Merge Sanity docs over local JSON.
 * `backgroundPathFor(doc)` returns the site-local background path.
 * Throws an Error listing every validation problem.
 */
export function mergeSanityContent({
  localCategories,
  localTemplates,
  sanityCategories,
  sanityTemplates,
  backgroundPathFor,
}) {
  const problems = [];

  const categories = [...localCategories];
  const categoryIndex = new Map(categories.map((c, i) => [c.slug, i]));
  const newCategories = [];
  for (const doc of sanityCategories) {
    const entry = categoryFromSanity(doc, problems);
    if (categoryIndex.has(entry.slug)) {
      categories[categoryIndex.get(entry.slug)] = entry;
    } else if (entry.slug) {
      newCategories.push(entry);
    }
  }
  newCategories.sort((a, b) => a.slug.localeCompare(b.slug));
  for (const entry of newCategories) {
    categoryIndex.set(entry.slug, categories.length);
    categories.push(entry);
  }
  const eventBySlug = new Map(categories.map((c) => [c.slug, c.event]));

  const templates = [...localTemplates];
  const templateIndex = new Map(templates.map((t, i) => [t.id, i]));
  const newTemplates = [];
  for (const doc of sanityTemplates) {
    const entry = templateFromSanity(
      doc,
      {
        backgroundPath: backgroundPathFor(doc),
        categoryEvent: eventBySlug.get(doc?.categorySlug),
      },
      problems,
    );
    if (entry.category && !categoryIndex.has(entry.category)) {
      problems.push(
        `template "${entry.id}": category "${entry.category}" does not exist locally or in Sanity`,
      );
    }
    if (templateIndex.has(entry.id)) {
      templates[templateIndex.get(entry.id)] = entry;
    } else if (entry.id) {
      newTemplates.push(entry);
    }
  }
  newTemplates.sort((a, b) => a.id.localeCompare(b.id));
  templates.push(...newTemplates);

  if (problems.length > 0) {
    throw new Error(
      `Sanity content is invalid (${problems.length} problem(s)):\n  - ${problems.join("\n  - ")}`,
    );
  }
  return {
    categories,
    templates,
    stats: {
      sanityCategories: sanityCategories.length,
      sanityTemplates: sanityTemplates.length,
      newCategories: newCategories.length,
      newTemplates: newTemplates.length,
      totalCategories: categories.length,
      totalTemplates: templates.length,
    },
  };
}
