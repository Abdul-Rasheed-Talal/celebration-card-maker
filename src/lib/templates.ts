import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import type { CardCategory, CardTemplate } from "./types";

const root = process.cwd();
const catalogPath = path.join(root, "data", "templates-catalog.json");
const templateRoot = path.join(root, "data", "templates");
const contentPath = path.join(root, "data", "content", "categories.json");
const SAFE_SLUG_RE = /^[a-z0-9-]+$/i;

function isNotFoundError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error.code === "ENOENT" || error.code === "ENOTDIR")
  );
}

type TemplateStore = {
  categories: CardCategory[];
  byCategory: Map<string, CardTemplate[]>;
  byId: Map<string, CardTemplate>;
  allTemplates: CardTemplate[];
};

let storePromise: Promise<TemplateStore> | null = null;

async function loadStore(): Promise<TemplateStore> {
  const contents = await readFile(contentPath, "utf8");
  const categories = JSON.parse(contents) as CardCategory[];
  const byCategory = new Map<string, CardTemplate[]>();
  const byId = new Map<string, CardTemplate>();

  // Fast path: load all 500 templates in a single unified JSON read
  let loadedFromCatalog = false;
  try {
    const rawCatalog = await readFile(catalogPath, "utf8");
    const parsed = JSON.parse(rawCatalog) as CardTemplate[];
    for (const { slug } of categories) {
      byCategory.set(slug, []);
    }
    for (const template of parsed) {
      const bucket = byCategory.get(template.category);
      if (bucket) {
        bucket.push(template);
      } else {
        byCategory.set(template.category, [template]);
      }
      byId.set(template.id, template);
    }
    for (const items of byCategory.values()) {
      items.sort((left, right) => left.id.localeCompare(right.id));
    }
    loadedFromCatalog = true;
  } catch (error) {
    if (!isNotFoundError(error)) {
      throw error;
    }
  }

  // Fallback for legacy per-file directory structure
  if (!loadedFromCatalog) {
    await Promise.all(
      categories.map(async ({ slug }) => {
        const directory = path.join(templateRoot, slug);
        let files: string[];
        try {
          files = await readdir(directory);
        } catch (error) {
          if (isNotFoundError(error)) {
            byCategory.set(slug, []);
            return;
          }
          throw error;
        }

        const items = await Promise.all(
          files
            .filter((file) => file.endsWith(".json"))
            .map(async (file) => {
              const raw = await readFile(path.join(directory, file), "utf8");
              return JSON.parse(raw) as CardTemplate;
            }),
        );

        items.sort((left, right) => left.id.localeCompare(right.id));
        byCategory.set(slug, items);
        for (const template of items) {
          byId.set(template.id, template);
        }
      }),
    );
  }

  const allTemplates = Array.from(byCategory.values())
    .flat()
    .sort((left, right) => left.id.localeCompare(right.id));

  return { categories, byCategory, byId, allTemplates };
}

function getStore(): Promise<TemplateStore> {
  if (!storePromise) {
    storePromise = loadStore().catch((error) => {
      storePromise = null;
      throw error;
    });
  }
  return storePromise;
}

export async function listCategories(): Promise<CardCategory[]> {
  const store = await getStore();
  return store.categories;
}

export async function listTemplates(category?: string): Promise<CardTemplate[]> {
  if (category && !SAFE_SLUG_RE.test(category)) {
    return [];
  }
  const store = await getStore();
  if (!category) {
    return store.allTemplates;
  }
  return store.byCategory.get(category) ?? [];
}

export async function findTemplate(
  category: string,
  templateId: string,
): Promise<CardTemplate | null> {
  if (!SAFE_SLUG_RE.test(category) || !SAFE_SLUG_RE.test(templateId)) {
    return null;
  }
  const store = await getStore();
  const match = store.byId.get(templateId);
  return match && match.category === category ? match : null;
}

export async function findTemplateById(templateId: string): Promise<CardTemplate | null> {
  if (!SAFE_SLUG_RE.test(templateId)) {
    return null;
  }
  const store = await getStore();
  return store.byId.get(templateId) ?? null;
}
