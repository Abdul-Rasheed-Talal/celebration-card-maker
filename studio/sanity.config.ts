import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./schemas";

/**
 * QuickCards Studio — the admin panel for adding templates/categories.
 * This is a separate tiny package (studio/package.json) so the website
 * itself carries zero Sanity dependencies. Deploy with:
 *   cd studio && npm install && npx sanity deploy
 * Project ID / dataset come from the environment so no IDs are committed:
 *   SANITY_STUDIO_PROJECT_ID=xxxx SANITY_STUDIO_DATASET=production npx sanity deploy
 */
export default defineConfig({
  name: "quickcards",
  title: "QuickCards Admin",
  projectId: process.env.SANITY_STUDIO_PROJECT_ID ?? "",
  dataset: process.env.SANITY_STUDIO_DATASET ?? "production",
  plugins: [structureTool()],
  schema: { types: schemaTypes },
});
