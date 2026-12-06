import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "@/components/layout/AdSlot";
import { getCategories, getGuides } from "@/lib/api-client";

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
    title: { absolute: `${guide.title} | QuickCard Guides` },
    description: guide.intro,
    alternates: { canonical: `/guides/${slug}` },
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

  return (
    <article className="content-page">
      <section className="content-section guide-content">
        <p className="eyebrow">Card-making guide</p>
        <h1>{guide.title}</h1>
        <p>{guide.intro}</p>
      </section>
      <div className="page-width"><AdSlot /></div>
      <section className="content-section guide-content">
        <h2>Make the message your own</h2>
        <p>
          Start with the relationship and the occasion. A specific detail, a
          shared memory, or a thoughtful hope for the months ahead can make a
          short greeting feel more personal than a long generic note. Keep the
          wording natural, and choose a tone that will feel comfortable to the
          person receiving it.
        </p>
        <h2>Choose a design and personalise it</h2>
        <p>
          Browse the {category.name.toLowerCase()} collection, then add a name,
          your own greeting, and an optional date. You can also add a photo; it
          stays in your browser while you edit. Preview the result, download a
          PNG or JPG, and share it with the recipient.
        </p>
        <Link className="button button-primary" href={`/${category.slug}`}>
          Browse {category.name}
        </Link>
      </section>
      <div className="page-width"><AdSlot /></div>
    </article>
  );
}
