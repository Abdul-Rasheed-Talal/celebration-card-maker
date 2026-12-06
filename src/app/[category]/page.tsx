import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "@/components/layout/AdSlot";
import JsonLd from "@/components/seo/JsonLd";
import TemplateGallery from "@/components/cards/TemplateGallery";
import { getCategories, getCategory, getTemplates } from "@/lib/api-client";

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
    alternates: { canonical: `/${category.slug}` },
    openGraph: {
      title: category.title,
      description: category.description,
      url: `/${category.slug}`,
      ...(preview ? { images: [{ url: preview }] } : {}),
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
  const [category, categories, templates] = await Promise.all([
    getCategory(slug),
    getCategories(),
    getTemplates(slug),
  ]);
  if (!category) notFound();

  const faqs = category.faqs.map(([question, answer]) => ({ question, answer }));
  return (
    <article className="content-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "QuickCard",
          applicationCategory: "MultimediaApplication",
          operatingSystem: "Web",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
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
        <p className="eyebrow">Free card collection</p>
        <h1>{category.name} — Free, Personalised, Download in Seconds</h1>
        <p>{category.intro}</p>
        <p>{category.ideas}</p>
      </div>
      <div className="page-width"><AdSlot /></div>
      <div className="page-width">
        <TemplateGallery templates={templates} heading={`Choose from 5 ${category.name.toLowerCase()}`} />
      </div>
      <section className="content-section steps-section">
        <p className="eyebrow">Three simple steps</p>
        <h2>How to make your card</h2>
        <ol className="steps-grid">
          <li><span>01</span><h3>Pick a design</h3><p>Choose one of the original designs in this collection.</p></li>
          <li><span>02</span><h3>Write your greeting</h3><p>Add a name and a message that sounds like you.</p></li>
          <li><span>03</span><h3>Download and share</h3><p>Save your card as PNG or JPG and send it to someone special.</p></li>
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
        <h2>Explore all card occasions</h2>
        <div className="text-link-row">
          {categories.filter((item) => item.slug !== category.slug).map((item) => (
            <Link href={`/${item.slug}`} key={item.slug}>{item.name}</Link>
          ))}
        </div>
      </section>
      <div className="page-width"><AdSlot /></div>
    </article>
  );
}
