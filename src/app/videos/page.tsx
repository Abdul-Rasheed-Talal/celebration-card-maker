import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import VideoGalleryClient from "@/components/video/VideoGalleryClient";
import { getSiteUrl, SITE_NAME } from "@/lib/site";
import { VIDEO_TEMPLATES } from "@/lib/video-templates";

export const metadata: Metadata = {
  title: "Free Animated Video Greeting Cards for Every Occasion — Share via Link",
  description:
    "Create free animated video greeting cards across all 25 occasions — Birthday, Wedding, Eid, Ramadan, Diwali, Christmas, Anniversary, Graduation, Thank You, and more. Share via a playable link or download as video.",
  alternates: { canonical: "/videos/" },
  openGraph: {
    title: "Free Animated Video Greeting Cards | QuickCard",
    description:
      "Make multi-slide photo reel greeting cards with music, transitions & effects — share via link or export HD video free.",
    url: "/videos/",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "QuickCard animated video greeting cards" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Animated Video Greeting Cards | QuickCard",
    description: "Create animated photo reel greeting cards with music and share via WhatsApp.",
    images: ["/og-image.png"],
  },
};

export default function VideosGalleryPage() {
  const siteUrl = getSiteUrl();
  return (
    <article className="content-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Free Animated Video Greeting Cards",
          url: `${siteUrl}/videos/`,
          isPartOf: { "@type": "WebSite", name: SITE_NAME, url: `${siteUrl}/` },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
            { "@type": "ListItem", position: 2, name: "Animated Video Cards", item: `${siteUrl}/videos/` },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Animated Video Greeting Cards",
          numberOfItems: VIDEO_TEMPLATES.length,
          itemListElement: VIDEO_TEMPLATES.map((t, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: t.title,
            url: `${siteUrl}/video-editor/${t.id}/`,
          })),
        }}
      />

      <div className="content-section category-intro">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Animated Video Cards" }]} />
        <p className="eyebrow">{VIDEO_TEMPLATES.length} animated themes · All 25 occasions · Free</p>
        <h1>Animated Video Greeting Cards</h1>
        <p className="category-short-lead">
          Personalise a festive animated card with your own message, gentle music chime, and mobile
          or widescreen layout — then share a direct playable link on WhatsApp or download as video.
        </p>
      </div>

      <div className="page-width">
        <VideoGalleryClient templates={VIDEO_TEMPLATES} />
      </div>

      <section className="content-section steps-section">
        <p className="eyebrow">Instant link sharing</p>
        <h2>How animated video cards work</h2>
        <ol className="steps-grid">
          <li>
            <span>01</span>
            <h3>Choose an animated theme</h3>
            <p>Pick from {VIDEO_TEMPLATES.length} motion themes across all 25 occasions — confetti, rose petals, lanterns, snowfall, or fireworks.</p>
          </li>
          <li>
            <span>02</span>
            <h3>Personalise &amp; choose aspect</h3>
            <p>Write your message, toggle the gentle music chime, and switch between 9:16, 1:1, or 16:9.</p>
          </li>
          <li>
            <span>03</span>
            <h3>Share your link anywhere</h3>
            <p>Copy a private link or tap WhatsApp — anyone who opens the link watches your animated card live.</p>
          </li>
        </ol>
        <div style={{ marginTop: 24 }}>
          <Link className="button button-secondary" href="/">
            Explore 598+ Photo &amp; Printable Cards →
          </Link>
        </div>
      </section>
    </article>
  );
}
