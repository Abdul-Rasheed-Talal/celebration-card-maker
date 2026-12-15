export const dynamic = "force-static";

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "QuickCard — Free Personalised Greeting Card Maker",
    short_name: "QuickCard",
    description:
      "Create and download free personalised greeting cards with your photo and message in seconds. No watermark, no sign-up.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf8f3",
    theme_color: "#0f6b62",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
