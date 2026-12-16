import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { getGuides } from "@/lib/api-client";

export const metadata: Metadata = {
  title: "Greeting Card Wording & Message Guides",
  description:
    "Original, heartfelt ideas for what to write in birthday, wedding, Eid, Christmas, anniversary, thank you, and sympathy cards.",
  alternates: { canonical: "/guides/" },
};

export default async function GuidesIndexPage() {
  const guides = await getGuides();
  return (
    <section className="content-section content-page">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Wording Guides" }]} />
      <p className="eyebrow">Ideas and inspiration</p>
      <h1>Greeting Card Wording Guides</h1>
      <p className="page-lead">
        Not sure what to write? Explore sincere, ready-to-personalise message ideas for every
        occasion, then drop your favourite wording straight into a free QuickCard template.
      </p>
      <div className="guide-list">
        {guides.map((guide) => (
          <article key={guide.slug} className="guide-card">
            <span className="guide-meta">{guide.readTime}</span>
            <h2>
              <Link href={`/guides/${guide.slug}`}>{guide.title}</Link>
            </h2>
            <p>{guide.intro}</p>
            <div className="guide-card-footer">
              <Link className="text-link" href={`/guides/${guide.slug}`}>
                Read guide →
              </Link>
              <Link className="guide-cat-link" href={`/${guide.category}`}>
                Browse matching cards
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
