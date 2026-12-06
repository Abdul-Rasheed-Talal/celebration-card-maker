import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import type { CardCategory, CardTemplate } from "./types";

const root = process.cwd();
const templateRoot = path.join(root, "data", "templates");
const contentPath = path.join(root, "data", "content", "categories.json");

export async function listCategories(): Promise<CardCategory[]> {
  const contents = await readFile(contentPath, "utf8");
  return JSON.parse(contents) as CardCategory[];
}

export async function listTemplates(category?: string): Promise<CardTemplate[]> {
  const categories = category
    ? [{ slug: category }]
    : await listCategories();

  const templates = await Promise.all(
    categories.map(async ({ slug }) => {
      const directory = path.join(templateRoot, slug);
      const files = await readdir(directory);
      return Promise.all(
        files
          .filter((file) => file.endsWith(".json"))
          .map(async (file) => {
            const contents = await readFile(path.join(directory, file), "utf8");
            return JSON.parse(contents) as CardTemplate;
          }),
      );
    }),
  );

  return templates.flat().sort((left, right) => left.title.localeCompare(right.title));
}

export async function findTemplate(
  category: string,
  templateId: string,
): Promise<CardTemplate | null> {
  try {
    const contents = await readFile(
      path.join(templateRoot, category, `${templateId}.json`),
      "utf8",
    );
    return JSON.parse(contents) as CardTemplate;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return null;
    }
    throw error;
  }
}

export async function findTemplateById(templateId: string): Promise<CardTemplate | null> {
  const categories = await listCategories();
  for (const category of categories) {
    const template = await findTemplate(category.slug, templateId);
    if (template) return template;
  }
  return null;
}
