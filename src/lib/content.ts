import { readFile } from "node:fs/promises";
import path from "node:path";

export type Guide = {
  slug: string;
  title: string;
  category: string;
  intro: string;
};

export async function getGuides(): Promise<Guide[]> {
  const file = path.join(process.cwd(), "data", "content", "guides.json");
  return JSON.parse(await readFile(file, "utf8")) as Guide[];
}
