import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CardRenderer from "@/components/cards/CardRenderer";
import TemplateGallery from "@/components/cards/TemplateGallery";
import AdSlot from "@/components/layout/AdSlot";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import { getCategories, getTemplate, getTemplates } from "@/lib/api-client";
import { getMessageIdeas } from "@/lib/message-ideas";
import { getSamplePreview } from "@/lib/sample-previews";
import { getSiteUrl, SITE_NAME } from "@/lib/site";

export const revalidate = 86400;
export const dynamicParams = false;

export async function generateStaticParams() {
  const categories = await getCategories();
  const entries = await Promise.all(
    categories.map(async (category) => {
      const templates = await getTemplates(category.slug);
      // Static export: every template page must be pre-rendered.
      // (Previously only the top 4 per category were built and the rest
      // rendered on-demand via ISR, which 404s under output: "export".)
      return templates.map((template) => ({
        category: category.slug,
        template: template.id,
      }));
    }),
  );
  return entries.flat();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; template: string }>;
}): Promise<Metadata> {
  const { category, template: id } = await params;
  const card = await getTemplate(category, id);
  if (!card) return {};
  const title = card.seoTitle || `${card.title} — Free Personalised Template | ${SITE_NAME}`;
  const description =
    card.seoDescription ||
    card.description ||
    `Personalise ${card.title} online for free. Add your own name, message, font style${card.photoWindow ? ", and photo" : ""}, then download in 1080×1440 HD with no watermark.`;
  return {
    title: { absolute: title },
    description,
    keywords: card.tags && card.tags.length > 0 ? card.tags : undefined,
    alternates: { canonical: `/${category}/${id}/` },
    openGraph: {
      title,
      description,
      url: `/${category}/${id}/`,
      images: [{ url: card.background, width: card.width, height: card.height, alt: card.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [card.background],
    },
  };
}

export default async function TemplatePage({
  params,
}: {
  params: Promise<{ category: string; template: string }>;
}) {
  const { category: slug, template: id } = await params;
  const [template, category, templates] = await Promise.all([
    getTemplate(slug, id),
    getCategories().then((categories) => categories.find((item) => item.slug === slug) ?? null),
    getTemplates(slug),
  ]);
  if (!template || !category) notFound();

  const related = templates.filter((item) => item.id !== template.id);
  const ideas = getMessageIdeas(category.slug);
  const sample = getSamplePreview(template);
  const siteUrl = getSiteUrl();

  return (
    <article className="content-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: template.title,
          description:
            template.seoDescription ||
            template.description ||
            `Free ${category.event.toLowerCase()} greeting card template you can personalise and download in HD.`,
          keywords: template.tags && template.tags.length > 0 ? template.tags.join(", ") : undefined,
          image: `${siteUrl}${template.background}`,
          url: `${siteUrl}/${category.slug}/${template.id}/`,
          isAccessibleForFree: true,
          creator: { "@type": "Organization", name: SITE_NAME },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
            { "@type": "ListItem", position: 2, name: category.name, item: `${siteUrl}/${category.slug}/` },
            { "@type": "ListItem", position: 3, name: template.title, item: `${siteUrl}/${category.slug}/${template.id}/` },
          ],
        }}
      />

      <div className="content-section template-detail">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: category.name, href: `/${category.slug}` },
            { label: template.title },
          ]}
        />

        <div className="template-detail-grid">
          <div className="template-detail-preview">
            <CardRenderer
              template={template}
              photoSrc={sample.photoSrc || undefined}
              values={sample.values}
              eager
            />
          </div>

          <div className="template-detail-info">
            <p className="eyebrow">{category.name}</p>
            <h1>{template.title}</h1>
            <p>
              {template.description || (
                <>
                  Personalise this free {category.event.toLowerCase()} card directly in your browser.
                  Customise the headline, recipient name, personal message, typography style
                  {template.photoWindow
                    ? ", and fit your own photo smoothly inside the framed window"
                    : " — no photo required"}
                  . Download an unwatermarked 1080×1440 HD image ready for WhatsApp, email, or home
                  printing.
                </>
              )}
            </p>
            {template.tags && template.tags.length > 0 ? (
              <ul className="template-tags" aria-label="Template tags">
                {template.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            ) : null}

            <ul className="template-specs">
              <li>
                <strong>Layout &amp; Exports:</strong>{" "}
                {template.width > template.height
                  ? "Widescreen Landscape (16:9)"
                  : Math.abs(template.width - template.height) < 10
                    ? "Square Social (1:1)"
                    : "Classic Portrait (3:4)"}{" "}
                · 7 HD PNG/JPG presets up to 4K Print
              </li>
              <li>
                <strong>Photo slot:</strong>{" "}
                {template.photoWindow
                  ? `Custom ${template.photoWindow.shape.replace("-", " ")} photo frame with zoom & pan`
                  : "Illustrated keepsake (no photo needed)"}
              </li>
              <li>
                <strong>Privacy:</strong> 100% browser-based · never uploaded
              </li>
              <li>
                <strong>Price:</strong> Free · no watermark · no sign-up
              </li>
            </ul>

            <div className="template-cta-row">
              {template.isPremium ? (
                <p className="premium-label">Premium · coming soon</p>
              ) : (
                <Link className="button button-primary" href={`/editor/${template.id}`}>
                  Personalise This Card Free
                </Link>
              )}
              <Link className="button button-secondary" href={`/${category.slug}`}>
                View all {category.name}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="page-width">
        <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_TEMPLATE} format="horizontal" />
      </div>

      <section className="content-section">
        <h2>Message ideas for this {category.event.toLowerCase()} card</h2>
        <ul className="guide-examples">
          {ideas.map((idea) => (
            <li key={idea.tone}>
              <strong>{idea.tone}:</strong> “{idea.text}”
            </li>
          ))}
        </ul>
      </section>

      <div className="content-section">
        <TemplateGallery
          templates={related}
          heading={`More ${category.name.toLowerCase()} you might like`}
        />
      </div>
    </article>
  );
}
