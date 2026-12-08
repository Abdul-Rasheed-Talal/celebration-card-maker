import Link from "next/link";
import CategoryBrowser from "@/components/cards/CategoryBrowser";
import HeroCardShowcase from "@/components/cards/HeroCardShowcase";
import SearchBox from "@/components/cards/SearchBox";
import TemplateCard from "@/components/cards/TemplateCard";
import AdSlot from "@/components/layout/AdSlot";
import JsonLd from "@/components/seo/JsonLd";
import { getCategories, getGuides, getTemplates } from "@/lib/api-client";
import { FEATURED_OCCASION_SLUGS, getSiteUrl, SITE_NAME } from "@/lib/site";
import { getPopularTemplates } from "@/lib/upcoming-occasions";

export const revalidate = 86400;

const HOME_FAQS: [string, string][] = [
  [
    "Is QuickCard completely free to use?",
    "Yes. Every card design on QuickCard is free to personalise and download in high-resolution PNG or JPG format with no watermarks and no account required.",
  ],
  [
    "Are my uploaded photos stored on a server?",
    "No. Your photos and messages are processed 100% locally inside your web browser. Nothing is uploaded to our servers, so family photos stay completely private on your device.",
  ],
  [
    "Can I use QuickCard on my phone and send cards on WhatsApp?",
    "Yes. QuickCard is built with a mobile-friendly studio editor. After personalising your card, tap Share / Copy Card on mobile to send it directly to WhatsApp, Messages, or Instagram, or save it to your camera roll.",
  ],
  [
    "What if I want a card without adding a photo?",
    "Every occasion includes both photo-frame designs (Arch, Medallion, Gallery Mat, Heritage Border) and an Illustrated Keepsake card that looks complete without uploading a photo.",
  ],
  [
    "What resolution are the downloaded greeting cards?",
    "Cards export at crisp 1080 × 1440 HD resolution, ideal for sharing on WhatsApp, Instagram, email, or printing at home on standard 3:4 photo card paper.",
  ],
];

export default async function Home() {
  const [categories, guides] = await Promise.all([getCategories(), getGuides()]);
  const templatesByCategory = await Promise.all(
    categories.map(async (category) => ({
      category,
      templates: await getTemplates(category.slug),
    })),
  );
  const allTemplates = templatesByCategory.flatMap(({ templates }) => templates);
  const popular = getPopularTemplates(templatesByCategory);
  const siteUrl = getSiteUrl();

  const categoryBySlug = new Map(categories.map((c) => [c.slug, c]));
  const quickPills = FEATURED_OCCASION_SLUGS.map((slug) => categoryBySlug.get(slug)).filter(
    (c): c is NonNullable<typeof c> => Boolean(c),
  );

  // Curate 3 distinct photo-frame hero showcase cards (Arch, Circle Medallion, Heritage Border)
  const heroCards = [
    templatesByCategory
      .find((x) => x.category.slug === "birthday-cards")
      ?.templates.find((t) => t.id.endsWith("-01")),
    templatesByCategory
      .find((x) => x.category.slug === "wedding-cards")
      ?.templates.find((t) => t.id.endsWith("-02")),
    templatesByCategory
      .find((x) => x.category.slug === "eid-cards")
      ?.templates.find((t) => t.id.endsWith("-04")),
  ].filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          url: siteUrl,
          description:
            "Free online greeting card maker with 105+ templates across 21 occasions.",
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: SITE_NAME,
          url: siteUrl,
          applicationCategory: "DesignApplication",
          operatingSystem: "Any (Web Browser)",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          description:
            "Create, personalise, and download HD greeting cards for free in your browser.",
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: HOME_FAQS.map(([question, answer]) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        }}
      />

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-grid">
          <div className="hero-content">
            <p className="eyebrow">Free · No watermark · No sign-up</p>
            <h1>Design a Personalised Greeting Card in 30 Seconds</h1>
            <p className="hero-copy">
              Pick from 105+ museum-inspired and trend-led cards across 21 occasions, fit your
              photo cleanly, add your words, and download in HD for mobile, desktop, or print.
            </p>

            <div className="hero-cta-row">
              <Link
                className="button button-primary hero-primary-cta"
                href="/editor/birthday-ornate-floral-frame-01"
              >
                Open Card Editor Free →
              </Link>
              <a className="button button-secondary hero-secondary-cta" href="#occasions">
                Browse 21 Occasions
              </a>
            </div>

            <SearchBox
              items={allTemplates.map(({ id, title, category, occasion }) => ({
                id,
                title,
                category,
                occasion,
              }))}
              categories={categories.map(({ slug, name, event }) => ({ slug, name, event }))}
            />

            <div className="hero-pills" aria-label="Popular occasions">
              {quickPills.map((cat) => (
                <Link key={cat.slug} href={`/${cat.slug}`} className="hero-pill">
                  {cat.event}
                </Link>
              ))}
            </div>

            <ul className="hero-trust" aria-label="QuickCard benefits">
              <li>1080×1440 HD PNG &amp; JPG</li>
              <li>Photos stay 100% on your device</li>
              <li>Ready for mobile &amp; desktop</li>
            </ul>
          </div>

          {/* Animated 3-Card Live Photo Preview Deck */}
          <HeroCardShowcase cards={heroCards} />
        </div>
      </section>

      {/* Popular Right Now */}
      <section className="content-section soft-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Trending this season</p>
            <h2>Popular right now</h2>
          </div>
          <p>Curated templates for upcoming celebrations and everyday moments.</p>
        </div>
        <div className="template-grid popular-grid">
          {popular.slice(0, 4).map((template, index) => (
            <TemplateCard template={template} key={template.id} eager={index < 2} />
          ))}
        </div>
      </section>

      <div className="page-width">
        <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME} format="horizontal" />
      </div>

      {/* Filterable 21 Occasions Browser */}
      <section className="content-section" id="occasions">
        <div className="section-heading">
          <div>
            <p className="eyebrow">21 curated collections</p>
            <h2>Browse cards by occasion</h2>
          </div>
          <p>Every occasion includes 4 precision photo frames plus an illustrated no-photo card.</p>
        </div>
        <CategoryBrowser
          items={templatesByCategory.map(({ category, templates }, index) => {
            // Showcase varied photo-frame styles (Arch, Medallion, Gallery Mat, Heritage) across occasions
            const photoTemplates = templates.filter((t) => Boolean(t.photoWindow));
            const previewTemplate =
              photoTemplates[index % Math.max(1, photoTemplates.length)] ?? templates[0] ?? null;
            return {
              category: { slug: category.slug, name: category.name, event: category.event },
              previewTemplate,
              count: templates.length,
            };
          })}
        />
      </section>

      {/* How It Works & Features */}
      <section className="content-section soft-section steps-section">
        <p className="eyebrow">Built for speed &amp; privacy</p>
        <h2>How QuickCard works</h2>
        <ol className="steps-grid">
          <li>
            <span>01</span>
            <h3>Choose a studio design</h3>
            <p>
              Pick a photo-frame layout (Arch, Medallion, Gallery Mat, Heritage Border) or a
              standalone illustrated card.
            </p>
          </li>
          <li>
            <span>02</span>
            <h3>Fit your photo &amp; words</h3>
            <p>
              Upload from your phone or computer, frame faces cleanly with pinch/zoom or one-tap
              presets, and pick your font style.
            </p>
          </li>
          <li>
            <span>03</span>
            <h3>Download or share directly</h3>
            <p>
              Export a crisp 1080×1440 PNG or JPG with zero watermark, or share straight to
              WhatsApp and Messages.
            </p>
          </li>
        </ol>
      </section>

      {/* Card Wording Guides Preview (SEO & Internal Linking) */}
      <section className="content-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Need the right words?</p>
            <h2>Card wording &amp; message guides</h2>
          </div>
          <Link className="text-link" href="/guides">
            View all {guides.length} guides →
          </Link>
        </div>
        <div className="guide-preview-grid">
          {guides.slice(0, 4).map((guide) => (
            <article key={guide.slug} className="guide-card">
              <span className="guide-meta">{guide.readTime}</span>
              <h3>
                <Link href={`/guides/${guide.slug}`}>{guide.title}</Link>
              </h3>
              <p>{guide.intro}</p>
              <Link className="text-link" href={`/guides/${guide.slug}`}>
                Read wording ideas →
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* Homepage FAQ */}
      <section className="content-section faq-section">
        <p className="eyebrow">Common questions</p>
        <h2>Frequently asked questions</h2>
        {HOME_FAQS.map(([question, answer]) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </section>
    </>
  );
}
