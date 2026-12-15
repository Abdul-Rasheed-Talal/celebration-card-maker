import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID ?? "",
    dataset: process.env.SANITY_STUDIO_DATASET ?? "production",
  },
  deployment: {
    // Set after first deploy if Sanity asks; keeps `sanity deploy` non-interactive.
    appId: process.env.SANITY_STUDIO_APP_ID,
  },
});
