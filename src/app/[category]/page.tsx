import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TemplateGallery from "@/components/cards/TemplateGallery";
import AdSlot from "@/components/layout/AdSlot";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import { getCategories, getCategory, getGuides, getTemplates } from "@/lib/api-client";
import { getSiteUrl, SITE_NAME } from "@/lib/site";
import { getVideoTemplatesForCategory } from "@/lib/video-templates";

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map(({ slug }) => ({ category: slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: slug } = await params;
  const [category, templates] = await Promise.all([
    getCategory(slug),
    getTemplates(slug),
  ]);
  if (!category) return {};
  const preview = templates[0]?.background;

  return {
    title: { absolute: category.title },
    description: category.description,
    alternates: { canonical: `/${category.slug}/` },
    openGraph: {
      title: category.title,
      description: category.description,
      url: `/${category.slug}/`,
      ...(preview ? { images: [{ url: preview, width: 900, height: 1200, alt: category.name }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: category.title,
      description: category.description,
      ...(preview ? { images: [preview] } : {}),
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: slug } = await params;
  const [category, categories, templates, guides] = await Promise.all([
    getCategory(slug),
    getCategories(),
    getTemplates(slug),
    getGuides(),
  ]);
  if (!category) notFound();

  const matchingGuide = guides.find((g) => g.category === category.slug);
  const categoryVideos = getVideoTemplatesForCategory(category.slug);
  const primaryVideo = categoryVideos[0] ?? null;
  const faqs = category.faqs.map(([question, answer]) => ({ question, answer }));
  const siteUrl = getSiteUrl();

  return (
    <article className="content-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: category.name,
          description: category.description,
          url: `${siteUrl}/${category.slug}/`,
          isPartOf: { "@type": "WebSite", name: SITE_NAME, url: `${siteUrl}/` },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
            { "@type": "ListItem", position: 2, name: category.name, item: `${siteUrl}/${category.slug}/` },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `${category.name} Templates`,
          numberOfItems: templates.length,
          itemListElement: templates.map((template, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: template.title,
            url: `${siteUrl}/${category.slug}/${template.id}/`,
            image: `${siteUrl}${template.background}`,
          })),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map(({ question, answer }) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        }}
      />

      <div className="content-section category-intro">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: category.name }]} />
        <p className="eyebrow">
          {category.slug === "ad-banner-maker"
            ? `${templates.length} studio ad & product banners · 16:9, 1:1 & Stories`
            : category.slug.endsWith("-invitations")
              ? `${templates.length} luxury invitations · Editable Date, Time, Venue & RSVP`
              : categoryVideos.length > 0
                ? `${templates.length} free designs · ${categoryVideos.length} animated video card${categoryVideos.length === 1 ? "" : "s"}`
                : `${templates.length} free personalised designs · HD download`}
        </p>
        <h1>Free {category.name} — Tap Any Design to Edit</h1>
        <p className="category-short-lead">{category.description}</p>

        {primaryVideo ? (
          <div
            className="category-video-callout"
            style={{
              background: `linear-gradient(125deg, ${primaryVideo.bgTop}, ${primaryVideo.bgBottom})`,
              color: primaryVideo.textPrimary,
              borderColor: primaryVideo.accent,
            }}
          >
            <div className="category-video-callout-copy">
              <span
                className="category-video-pill"
                style={{
                  background: primaryVideo.accent,
                  color: "#162420",
                }}
              >
                ▶ Animated Video Card
              </span>
              <strong>{primaryVideo.title}</strong>
              <p style={{ color: primaryVideo.textMuted }}>
                Send a playable animated {category.event.toLowerCase()} video card with music chime via a direct link or WhatsApp.
              </p>
            </div>
            <div className="category-video-callout-actions">
              <Link
                className="button button-primary category-video-btn"
                href={`/video-editor/${primaryVideo.id}`}
              >
                Create Video Card →
              </Link>
              {categoryVideos.length > 1 ? (
                <Link
                  className="category-video-more"
                  href={`/video-editor/${categoryVideos[1].id}`}
                  style={{ color: primaryVideo.accent }}
                >
                  + {categoryVideos[1].title}
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      {/* Templates immediately visible near the top on mobile & desktop */}
      <div className="page-width">
        <TemplateGallery
          templates={templates}
          heading={`Choose from ${templates.length} ${category.name.toLowerCase()}`}
          showFilters
        />
      </div>

      <div className="page-width">
        <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_CATEGORY} format="horizontal" />
      </div>

      <section className="content-section category-editorial">
        <h2>About our {category.name.toLowerCase()}</h2>
        <p className="ideas-paragraph">{category.intro}</p>
        {matchingGuide ? (
          <p className="category-guide-banner">
            Looking for message wording? Read our{" "}
            <Link href={`/guides/${matchingGuide.slug}`}>{matchingGuide.title}</Link>.
          </p>
        ) : null}
        <h2 style={{ marginTop: 28 }}>What to write inside your {category.event.toLowerCase()} card</h2>
        <p className="ideas-paragraph">{category.ideas}</p>
      </section>

      <section className="content-section steps-section">
        <p className="eyebrow">Three simple steps</p>
        <h2>How to make your {category.event.toLowerCase()} card</h2>
        <ol className="steps-grid">
          <li>
            <span>01</span>
            <h3>Pick a design</h3>
            <p>Choose a photo-frame template or an illustrated keepsake card above.</p>
          </li>
          <li>
            <span>02</span>
            <h3>Add your photo &amp; words</h3>
            <p>Personalise the headline, name, message, font, and optional photo on your device.</p>
          </li>
          <li>
            <span>03</span>
            <h3>Download &amp; share</h3>
            <p>Save a crisp 1080×1440 PNG or JPG with no watermark and send it anywhere.</p>
          </li>
        </ol>
      </section>

      <section className="content-section faq-section">
        <h2>Frequently asked questions</h2>
        {faqs.map(({ question, answer }) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </section>

      <section className="content-section related-categories">
        <h2>Explore other card occasions</h2>
        <div className="text-link-row">
          {categories
            .filter((item) => item.slug !== category.slug)
            .map((item) => (
              <Link href={`/${item.slug}`} key={item.slug}>
                {item.name}
              </Link>
            ))}
        </div>
      </section>
    </article>
  );
}
