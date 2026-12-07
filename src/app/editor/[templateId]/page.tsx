import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import EditorForm from "@/components/editor/EditorForm";
import { getCategories, getTemplateById, getTemplates } from "@/lib/api-client";

export async function generateStaticParams() {
  const categories = await getCategories();
  const templates = await Promise.all(
    categories.map(async (category) => {
      return (await getTemplates(category.slug))
        .filter((template) => !template.isPremium)
        .map((template) => ({ templateId: template.id }));
    }),
  );
  return templates.flat();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ templateId: string }>;
}): Promise<Metadata> {
  const { templateId } = await params;
  const template = await getTemplateById(templateId);
  if (!template) return {};
  return {
    title: { absolute: `Edit ${template.title} | QuickCard` },
    description: `Personalise ${template.title} for ${template.occasion.toLowerCase()} with your name, message, optional date, and photo.`,
    robots: { index: false, follow: true },
  };
}

export default async function EditorPage({
  params,
}: {
  params: Promise<{ templateId: string }>;
}) {
  const { templateId } = await params;
  const template = await getTemplateById(templateId);
  if (!template) notFound();

  if (template.isPremium) {
    return (
      <section className="content-section editor-locked">
        <p className="eyebrow">Premium template</p>
        <h1>Premium · coming soon</h1>
        <p>This design is not available in the free editor yet.</p>
        <Link className="button button-secondary" href={`/${template.category}/${template.id}`}>
          Back to card details
        </Link>
      </section>
    );
  }

  return (
    <section className="content-section editor-page">
      <div className="editor-topbar">
        <Link className="editor-back-link" href={`/${template.category}`}>
          ← All {template.occasion} Cards
        </Link>
        <div className="editor-title-wrap">
          <h1>{template.title}</h1>
        </div>
      </div>
      <EditorForm template={template} />
    </section>
  );
}
