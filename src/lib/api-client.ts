import {
  findTemplate,
  findTemplateById,
  listCategories,
  listTemplates,
} from "./templates";
import { getGuides } from "./content";

export const getCategories = listCategories;
export const getTemplates = listTemplates;
export const getTemplate = findTemplate;
export const getTemplateById = findTemplateById;
export { getGuides };

export async function getCategory(slug: string) {
  const categories = await getCategories();
  return categories.find((category) => category.slug === slug) ?? null;
}
