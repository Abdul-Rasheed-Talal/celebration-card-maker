import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CardRenderer from "@/components/cards/CardRenderer";
import TemplateGallery from "@/components/cards/TemplateGallery";
import AdSlot from "@/components/layout/AdSlot";
import { getCategories, getTemplate, getTemplates } from "@/lib/api-client";

export async function generateStaticParams() {
  const categories = await getCategories();
  const entries = await Promise.all(
    categories.map(async (category) => {
      const templates = await getTemplates(category.slug);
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
  const title = `${card.title} | QuickCard`;
  const description = `Personalise ${card.title} with your own name, message, optional date or photo, then download it free.`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/${category}/${id}` },
    openGraph: {
      title,
      description,
      url: `/${category}/${id}`,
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

  const related = templates.filter((item) => item.id !== template.id).slice(0, 6);
  return (
    <article className="content-page">
      <div className="content-section template-detail">
        <p className="eyebrow"><Link href={`/${category.slug}`}>{category.name}</Link></p>
        <div className="template-detail-grid">
          <CardRenderer template={template} eager />
          <div>
            <h1>{template.title}</h1>
            <p>
              This original {category.event.toLowerCase()} design pairs a {template.title.split(" ").slice(2, 4).join(" ").toLowerCase()} look with an easy-to-read greeting. Add a personal name and message, include a date or photo if you like, and preview your card before downloading.
            </p>
            {template.isPremium ? (
              <p className="premium-label">Premium · coming soon</p>
            ) : (
              <Link className="button button-primary" href={`/editor/${template.id}`}>
                Edit this card
              </Link>
            )}
          </div>
        </div>
      </div>
      <div className="page-width"><AdSlot /></div>
      <div className="content-section">
        <TemplateGallery templates={related} heading="More designs you might like" />
      </div>
      <div className="page-width"><AdSlot /></div>
    </article>
  );
}
