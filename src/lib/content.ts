import { readFile } from "node:fs/promises";
import path from "node:path";

export type GuideSection = {
  heading: string;
  body: string;
  examples?: string[];
};

export type Guide = {
  slug: string;
  title: string;
  category: string;
  readTime: string;
  intro: string;
  sections: GuideSection[];
};

let guidesCache: Promise<Guide[]> | null = null;

export function getGuides(): Promise<Guide[]> {
  if (!guidesCache) {
    const file = path.join(process.cwd(), "data", "content", "guides.json");
    guidesCache = readFile(file, "utf8")
      .then((raw) => JSON.parse(raw) as Guide[])
      .catch((error) => {
        guidesCache = null;
        throw error;
      });
  }
  return guidesCache;
}
