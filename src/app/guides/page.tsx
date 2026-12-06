import Link from "next/link";
import { getGuides } from "@/lib/api-client";

export const metadata = {
  title: "Card-making guides",
  description: "Helpful, original ideas for writing a personal greeting card.",
};

export default async function GuidesIndexPage() {
  const guides = await getGuides();
  return (
    <section className="content-section content-page">
      <p className="eyebrow">Ideas and inspiration</p>
      <h1>Card-making guides</h1>
      <p>Find a few words to start with, then make the message your own.</p>
      <div className="guide-list">
        {guides.map((guide) => (
          <article key={guide.slug}>
            <h2><Link href={`/guides/${guide.slug}`}>{guide.title}</Link></h2>
            <p>{guide.intro}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
