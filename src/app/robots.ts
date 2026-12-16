export const dynamic = "force-static";

import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/editor/",
          "/video-editor/",
          "/watch",
          "/sorry/view",
          "/login",
          "/signup",
          "/account",
          "/my-cards",
          "/api/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
