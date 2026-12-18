import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "@/components/layout/AdSlot";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import TemplateGallery from "@/components/cards/TemplateGallery";
import JsonLd from "@/components/seo/JsonLd";
import { getCategories, getGuides, getTemplates } from "@/lib/api-client";
import { getSiteUrl, SITE_NAME } from "@/lib/site";

export async function generateStaticParams() {
  const guides = await getGuides();
  return guides.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = (await getGuides()).find((item) => item.slug === slug);
  if (!guide) return {};
  return {
    title: { absolute: `${guide.title} | ${SITE_NAME}` },
    description: guide.intro,
    alternates: { canonical: `/guides/${slug}/` },
    openGraph: {
      type: "article",
      title: guide.title,
      description: guide.intro,
      url: `/guides/${slug}/`,
    },
  };
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [guides, categories] = await Promise.all([getGuides(), getCategories()]);
  const guide = guides.find((item) => item.slug === slug);
  const category = guide
    ? categories.find((item) => item.slug === guide.category)
    : null;
  if (!guide || !category) notFound();

  const [templates] = await Promise.all([getTemplates(category.slug)]);
  const otherGuides = guides.filter((g) => g.slug !== guide.slug).slice(0, 4);
  const siteUrl = getSiteUrl();

  return (
    <article className="content-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
            { "@type": "ListItem", position: 2, name: "Wording Guides", item: `${siteUrl}/guides/` },
            { "@type": "ListItem", position: 3, name: guide.title, item: `${siteUrl}/guides/${guide.slug}/` },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: guide.title,
          description: guide.intro,
          author: { "@type": "Organization", name: SITE_NAME },
          publisher: { "@type": "Organization", name: SITE_NAME, url: siteUrl },
          mainEntityOfPage: `${siteUrl}/guides/${guide.slug}/`,
        }}
      />

      <section className="content-section guide-content">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Wording Guides", href: "/guides" },
            { label: category.event },
          ]}
        />
        <p className="eyebrow">Wording guide · {guide.readTime}</p>
        <h1>{guide.title}</h1>
        <p className="guide-intro">{guide.intro}</p>
      </section>

      <div className="page-width">
        <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_GUIDE} format="horizontal" />
      </div>

      <section className="content-section guide-content">
        {guide.sections.map((section) => (
          <div key={section.heading} className="guide-block">
            <h2>{section.heading}</h2>
            <p>{section.body}</p>
            {section.examples && section.examples.length > 0 ? (
              <ul className="guide-examples">
                {section.examples.map((example) => (
                  <li key={example}>“{example}”</li>
                ))}
              </ul>
            ) : null}
          </div>
        ))}

        <div className="guide-cta-box">
          <h2>Turn your message into a personalised card</h2>
          <p>
            Pick any free {category.name.toLowerCase()} template below, paste or adapt your
            favourite message, add an optional photo, and download a crisp HD card in seconds.
          </p>
          <Link className="button button-primary" href={`/${category.slug}`}>
            Browse all {category.name}
          </Link>
        </div>
      </section>

      <div className="page-width">
        <TemplateGallery
          templates={templates.slice(0, 4)}
          heading={`Free ${category.name} ready to personalise`}
        />
      </div>

      <section className="content-section">
        <h2>More wording guides</h2>
        <div className="text-link-row">
          {otherGuides.map((other) => (
            <Link key={other.slug} href={`/guides/${other.slug}`}>
              {other.title}
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
