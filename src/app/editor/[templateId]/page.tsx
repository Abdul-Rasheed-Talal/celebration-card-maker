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
    description: `Personalise ${template.title} for ${template.occasion.toLowerCase()} with your name, message, and optional date${template.photoWindow ? ", and photo" : ""}.`,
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
      <p className="eyebrow"><Link href={`/${template.category}/${template.id}`}>Back to card</Link></p>
      <h1>Personalise your card</h1>
      <p className="editor-subtitle">{template.title}</p>
      <ol className="editor-instructions" aria-label="How to personalise your card">
        {template.photoWindow ? <li><span>1</span> Upload your photo.</li> : null}
        <li><span>{template.photoWindow ? "2" : "1"}</span> Write your name and message.</li>
        <li><span>{template.photoWindow ? "3" : "2"}</span> Download and share.</li>
      </ol>
      <EditorForm template={template} />
    </section>
  );
}
