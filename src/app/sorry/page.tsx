import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import CreatorForm from "@/components/interactive/CreatorForm";
import { getSiteUrl, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Free Animated Sorry Card Link",
  description:
    "Choose an animated Sorry Page design, add their name and your apology, then copy or share a personal link.",
  alternates: { canonical: "/sorry/" },
  openGraph: {
    title: "Create an Animated Sorry Card",
    description: "Choose a design and send a beautiful interactive apology.",
    url: "/sorry/",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "QuickCard animated Sorry Card maker" }],
  },
};

export default function SorryPage() {
  const siteUrl = getSiteUrl();

  return (
    <article className="content-page ic-simple-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Animated Sorry Card Link Maker",
          url: `${siteUrl}/sorry/`,
          applicationCategory: "EntertainmentApplication",
          operatingSystem: "Any",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          isPartOf: { "@type": "WebSite", name: SITE_NAME, url: siteUrl },
        }}
      />
      <div className="content-section">
        <CreatorForm />
      </div>
    </article>
  );
}
