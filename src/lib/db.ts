import { getTemplate as loadTemplate, getTemplates } from "./api-client";
import type { CardTemplate } from "./types";

export async function listTemplates(): Promise<CardTemplate[]> {
  return getTemplates();
}

export async function getTemplate(
  category: string,
  id: string,
): Promise<CardTemplate | null> {
  return loadTemplate(category, id);
}

export async function saveCard(): Promise<null> {
  return null;
}

export async function getUserCards(): Promise<[]> {
  return [];
}
