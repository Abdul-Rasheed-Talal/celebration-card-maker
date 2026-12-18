import { defineConfig } from "sanity";
import { structureTool, type StructureBuilder } from "sanity/structure";
import { UploadGuidePane } from "./components/UploadGuidePane";
import { schemaTypes } from "./schemas";

/**
 * QuickCards Studio — the admin panel for managing templates & categories.
 * Organized sidebar:
 *  - How to Upload Templates (built-in beginner guide)
 *  - All Card Templates
 *  - Templates by Category (drill into any of the 34 occasions)
 *  - Card Categories (SEO, intro, FAQs)
 */
const structure = (S: StructureBuilder) =>
  S.list()
    .title("QuickCards CMS")
    .items([
      S.listItem()
        .id("upload-guide")
        .title("📖 How to Upload Templates (Guide)")
        .child(S.component(UploadGuidePane).title("How to Upload Templates")),
      S.divider(),
      S.documentTypeListItem("template").title("All Card Templates"),
      S.listItem()
        .title("Templates by Category")
        .child(
          S.documentTypeList("category")
            .title("Pick a Category")
            .child((categoryId) =>
              S.documentList()
                .title("Templates")
                .schemaType("template")
                .filter('_type == "template" && category._ref == $categoryId')
                .params({ categoryId }),
            ),
        ),
      S.divider(),
      S.documentTypeListItem("category").title("Card Categories (SEO & FAQs)"),
    ]);

export default defineConfig({
  name: "quickcards",
  title: "QuickCards Admin",
  projectId: process.env.SANITY_STUDIO_PROJECT_ID ?? "",
  dataset: process.env.SANITY_STUDIO_DATASET ?? "production",
  plugins: [structureTool({ structure })],
  schema: { types: schemaTypes },
});
