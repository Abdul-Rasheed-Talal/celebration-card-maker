import Link from "next/link";
import CardRenderer from "@/components/cards/CardRenderer";
import SearchBox from "@/components/cards/SearchBox";
import TemplateCard from "@/components/cards/TemplateCard";
import JsonLd from "@/components/seo/JsonLd";
import { getCategories, getTemplates } from "@/lib/api-client";
import { getPopularTemplates } from "@/lib/upcoming-occasions";

export const revalidate = 86400;

export default async function Home() {
  const categories = await getCategories();
  const templatesByCategory = await Promise.all(
    categories.map(async (category) => ({
      category,
      templates: await getTemplates(category.slug),
    })),
  );
  const allTemplates = templatesByCategory.flatMap(({ templates }) => templates);
  const popular = getPopularTemplates(templatesByCategory);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "QuickCard",
          applicationCategory: "MultimediaApplication",
          operatingSystem: "Web",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          description: "Create and download personalised greeting cards for free.",
        }}
      />
      <section className="hero">
        <p className="eyebrow">A little more personal</p>
        <h1>Free Personalised Cards for Every Occasion — Make One in 30 Seconds</h1>
        <p className="hero-copy">
          Choose a design, add a photo and your own words, then download a card
          that is ready to share.
        </p>
        <SearchBox
          items={allTemplates.map(({ id, title, category }) => ({ id, title, category }))}
        />
        <p className="hero-note">Free to download · No account needed · Photos stay on your device</p>
      </section>

      <section className="content-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Find your moment</p>
            <h2>Cards for every occasion</h2>
          </div>
          <p>21 occasions, with five finished designs for each.</p>
        </div>
        <div className="category-grid">
          {templatesByCategory.map(({ category, templates }) => (
            <Link className="category-card" href={`/${category.slug}`} key={category.slug}>
              {templates[0] ? (
                <CardRenderer template={templates[0]} />
              ) : null}
              <span className="category-card-copy">
                <strong>{category.name}</strong>
                <span>5 card designs</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="content-section soft-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Start with a favourite</p>
            <h2>Popular right now</h2>
          </div>
          <p>For the next upcoming celebrations in the UK and USA.</p>
        </div>
        <div className="template-grid popular-grid">
          {popular.map((template) => (
            <TemplateCard template={template} key={template.id} />
          ))}
        </div>
      </section>

      <section className="content-section steps-section">
        <p className="eyebrow">Simple by design</p>
        <h2>Make a card in three easy steps</h2>
        <ol className="steps-grid">
          <li><span>01</span><h3>Pick a design</h3><p>Browse a collection and choose a card that feels right.</p></li>
          <li><span>02</span><h3>Make it personal</h3><p>Add a name, your message, a date, or an optional photo.</p></li>
          <li><span>03</span><h3>Download and share</h3><p>Save a PNG or JPG, then send it wherever you like.</p></li>
        </ol>
      </section>
    </>
  );
}
