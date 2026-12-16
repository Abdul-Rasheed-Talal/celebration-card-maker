import Link from "next/link";
import CategoryBrowser from "@/components/cards/CategoryBrowser";
import LayoutShowcase from "@/components/cards/LayoutShowcase";
import SearchBox from "@/components/cards/SearchBox";
import TemplateCard from "@/components/cards/TemplateCard";
import AdSlot from "@/components/layout/AdSlot";
import JsonLd from "@/components/seo/JsonLd";
import { EventDeck, EventHeroCopy, EventPills, EventStrip } from "@/components/events/EventHero";
import GiftBox, { type GiftPack } from "@/components/events/GiftBox";
import HeroAtmosphere from "@/components/events/HeroArt";
import { EVENTS } from "@/lib/events";
import VideoTemplateCard from "@/components/video/VideoTemplateCard";
import { getCategories, getGuides, getTemplates } from "@/lib/api-client";
import { FEATURED_OCCASION_SLUGS, getSiteUrl, SITE_NAME } from "@/lib/site";
import { getPopularTemplates } from "@/lib/upcoming-occasions";
import { VIDEO_TEMPLATES } from "@/lib/video-templates";

export const revalidate = 86400;

const HOME_FAQS: [string, string][] = [
  [
    "Is QuickCard completely free to use?",
    "Yes. All 598+ static card and ad banner templates and 26 animated video greeting cards across 34 occasions are free to personalise, share via link, and download in HD with no watermarks and no account required.",
  ],
  [
    "Can I share an animated Happy Birthday or Eid video card via a link?",
    "Yes. Every single occasion includes an animated video card. Personalise your headline, name, and message, then tap Copy Shareable Video Link or Send on WhatsApp. Anyone who opens your link can play the animated card right in their browser — or download it as a video clip.",
  ],
  [
    "Are my uploaded photos stored on a server?",
    "No. Your photos and messages are processed 100% locally inside your web browser. Nothing is uploaded to our servers, so family photos stay completely private on your device.",
  ],
  [
    "Which card sizes and layouts are available?",
    "Every occasion includes 20 unique designs across Classic Portrait (3:4), Square Social (1:1), Widescreen Landscape (16:9), and Museum Fine-Art Prints — plus 7 HD download resolutions from Mobile Stories (1080×1920) to Desktop (1920×1080) and 4K Print (2160×2880).",
  ],
  [
    "What if I want a card without adding a photo?",
    "Every occasion includes multiple illustrated and museum fine-art typography cards that look complete without uploading a photo.",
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
  const totalTemplates = templatesByCategory.reduce(
    (sum, item) => sum + item.templates.length,
    0,
  );
  const popular = getPopularTemplates(templatesByCategory);
  const siteUrl = getSiteUrl();

  const categoryBySlug = new Map(categories.map((c) => [c.slug, c]));
  const quickPills = FEATURED_OCCASION_SLUGS.map((slug) => categoryBySlug.get(slug)).filter(
    (c): c is NonNullable<typeof c> => Boolean(c),
  );

  const findCard = (slug: string, suffix: string) =>
    templatesByCategory
      .find((x) => x.category.slug === slug)
      ?.templates.find((t) => t.id.endsWith(suffix));

  // Hero 3-card animated deck (showcasing 3 distinct editorial styles)
  const heroCards = [
    findCard("birthday-cards", "-08") ?? findCard("birthday-cards", "-01"),
    findCard("wedding-cards", "-09") ?? findCard("wedding-cards", "-02"),
    findCard("eid-cards", "-11") ?? findCard("eid-cards", "-03"),
  ].filter((t): t is NonNullable<typeof t> => Boolean(t));

  // Event theming: hero deck + gift pack per event category (client swaps
  // after mount based on the visitor's date; server HTML stays generic).
  const eventDecks: Record<string, typeof heroCards> = {};
  const giftPacks: Record<string, GiftPack> = {};
  for (const event of EVENTS) {
    if (!event.categorySlug) continue;
    const templates =
      templatesByCategory.find((x) => x.category.slug === event.categorySlug)
        ?.templates ?? [];
    if (templates.length === 0) continue;
    const deck = ["-08", "-12", "-05"]
      .map((suffix) => templates.find((t) => t.id.endsWith(suffix)))
      .filter((t): t is NonNullable<typeof t> => Boolean(t));
    if (deck.length === 3) eventDecks[event.id] = deck;
    const video = event.gift.videoTemplateId
      ? VIDEO_TEMPLATES.find((v) => v.id === event.gift.videoTemplateId)
      : undefined;
    giftPacks[event.id] = {
      templates: templates
        .filter((t) => !t.isPremium)
        .slice(0, 9)
        .map(({ id, title, background, alt }) => ({ id, title, background, alt })),
      videoTemplateId: video?.id,
      videoTitle: video?.title,
    };
  }

  // Curated Multi-Format Homepage Showcase
  const pickList = (pairs: [string, string][]) =>
    pairs
      .map(([slug, suffix]) => findCard(slug, suffix))
      .filter((t): t is NonNullable<typeof t> => Boolean(t));

  // Editorial Bento Grid: 16:9 wide (span 2) + 2 vertical cards, then 2 square/portrait + 16:9 wide (span 2)
  const bentoCards = pickList([
    ["birthday-cards", "-19"],
    ["wedding-cards", "-08"],
    ["anniversary-cards", "-10"],
    ["eid-cards", "-17"],
    ["mothers-day-cards", "-18"],
    ["ramadan-cards", "-20"],
  ]);

  const landscapeShowcase = pickList([
    ["birthday-cards", "-19"],
    ["wedding-cards", "-20"],
    ["ramadan-cards", "-07"],
    ["retirement-cards", "-19"],
  ]);

  const squareShowcase = pickList([
    ["birthday-cards", "-17"],
    ["anniversary-cards", "-18"],
    ["baby-shower-cards", "-06"],
    ["engagement-cards", "-17"],
  ]);

  const portraitShowcase = pickList([
    ["birthday-cards", "-08"],
    ["wedding-cards", "-09"],
    ["eid-cards", "-11"],
    ["christmas-cards", "-12"],
  ]);

  const fineArtShowcase = pickList([
    ["birthday-cards", "-14"],
    ["wedding-cards", "-15"],
    ["thank-you-cards", "-05"],
    ["graduation-cards", "-16"],
  ]);

  // Featured Luxury Event Invitations (Dholki, Mehndi, Wedding/Nikah, Birthday Party)
  const featuredInvitations = pickList([
    ["dholki-invitations", "-01"],
    ["mehndi-invitations", "-04"],
    ["wedding-invitations", "-03"],
    ["birthday-invitations", "-06"],
  ]);

  // Featured Business & Product Ad Banners (Sale, New Arrival, Fashion, Flash Sale)
  const adBannerTemplates =
    templatesByCategory.find((x) => x.category.slug === "ad-banner-maker")?.templates ?? [];
  const featuredAdBanners = pickList([
    ["ad-banner-maker", "-01"],
    ["ad-banner-maker", "-02"],
    ["ad-banner-maker", "-10"],
    ["ad-banner-maker", "-17"],
  ]);

  // Curated 4 diverse animated video cards for homepage preview
  const featuredVideos = [
    VIDEO_TEMPLATES.find((v) => v.id === "birthday-confetti-celebration"),
    VIDEO_TEMPLATES.find((v) => v.id === "wedding-floating-petals"),
    VIDEO_TEMPLATES.find((v) => v.id === "eid-lantern-starlight"),
    VIDEO_TEMPLATES.find((v) => v.id === "congratulations-fireworks"),
  ].filter((v): v is NonNullable<typeof v> => Boolean(v));

  // Lightweight curated search index (3 varied styles per category + any manager-tagged templates)
  const searchTemplates = templatesByCategory.flatMap(({ templates }) => {
    const picked = new Map<string, (typeof templates)[number]>();
    for (const candidate of [templates[0], templates[7], templates[18]]) {
      if (candidate) picked.set(candidate.id, candidate);
    }
    for (const candidate of templates) {
      if (candidate.tags && candidate.tags.length > 0) {
        picked.set(candidate.id, candidate);
      }
    }
    return Array.from(picked.values());
  });

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: SITE_NAME,
          url: `${siteUrl}/`,
          logo: `${siteUrl}/og-image.png`,
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          url: `${siteUrl}/`,
          description: `Free online greeting card, invitation & animated video card maker with ${totalTemplates}+ templates and ${VIDEO_TEMPLATES.length} animated video cards across ${categories.length} occasions.`,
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
            "Create, personalise, share via link, and download HD greeting cards & animated video cards for free.",
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "QuickCard Greeting Card Occasions",
          numberOfItems: categories.length,
          itemListElement: categories.map((category, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: category.name,
            url: `${siteUrl}/${category.slug}/`,
          })),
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
        <HeroAtmosphere />
        <div className="hero-grid">
          <div className="hero-content">
            <EventHeroCopy
              genericEyebrow="Free · No watermark · No sign-up"
              genericHeadline="Design a Personalised Greeting Card or Video Card in 30 Seconds"
              genericCopy={`Pick from ${totalTemplates}+ museum-inspired portrait, square, and widescreen templates across ${categories.length} occasions — or send an animated video card via a direct link.`}
              genericCtaHref="/editor/birthday-art-deco-sunburst-08"
              genericCtaLabel="Create Card Free"
            >
              <SearchBox
                items={searchTemplates.map(({ id, title, category, occasion, tags }) => ({
                  id,
                  title,
                  category,
                  occasion,
                  tags:
                    category === "ad-banner-maker"
                      ? [...(tags ?? []), "ads", "banner", "product ad", "promo", "sale", "business"]
                      : tags,
                }))}
                categories={templatesByCategory.map(({ category, templates }) => ({
                  slug: category.slug,
                  name: category.name,
                  event: category.event,
                  count: templates.length,
                }))}
                videos={VIDEO_TEMPLATES.map(({ id, title, occasion }) => ({
                  id,
                  title,
                  occasion,
                }))}
              />
            </EventHeroCopy>

            <EventPills
              pills={quickPills.map((cat) => ({ slug: cat.slug, event: cat.event }))}
            />

            <ul className="hero-trust" aria-label="QuickCard benefits">
              <li>20 unique designs per occasion</li>
              <li>26 animated video cards</li>
              <li>Photos stay 100% on your device</li>
            </ul>
          </div>

          <EventDeck defaultCards={heroCards} decks={eventDecks} />
        </div>
      </section>

      <EventStrip />
      <GiftBox packs={giftPacks} />

      {/* Value & Orientation Strip */}
      <section className="home-stats-strip" aria-label="QuickCard highlights">
        <div className="home-stats-inner">
          <div className="home-stat-item">
            <strong>{totalTemplates}+ Templates</strong>
            <span>20 styles for every occasion</span>
          </div>
          <div className="home-stat-item">
            <strong>{VIDEO_TEMPLATES.length} Video Cards</strong>
            <span>Playable link &amp; video export</span>
          </div>
          <div className="home-stat-item">
            <strong>7 HD Export Sizes</strong>
            <span>Phone Story, Square, 16:9 &amp; 4K</span>
          </div>
          <div className="home-stat-item">
            <strong>100% Private</strong>
            <span>Zero uploads · Zero watermarks</span>
          </div>
        </div>
      </section>

      {/* Editorial Multi-Format Template Showcase (Bento + Format Tabs) */}
      <section className="content-section" id="layouts">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Curated studio collection</p>
            <h2>Explore Art Deco, Botanical, Editorial &amp; Widescreen Cards</h2>
          </div>
          <p>
            Mix of 16:9 widescreen, 1:1 social square, 3:4 portrait arches, and museum fine-art
            prints — tap any card to edit instantly.
          </p>
        </div>
        <LayoutShowcase
          bentoCards={bentoCards}
          landscapeCards={landscapeShowcase}
          squareCards={squareShowcase}
          portraitCards={portraitShowcase}
          fineArtCards={fineArtShowcase}
        />
      </section>

      {/* Luxury Event Invitation Cards Showcase */}
      <section className="content-section soft-section" id="invitations">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Ready-made · Date, Time, Venue &amp; RSVP</p>
            <h2>Event Invitation Cards — Wedding, Dholki, Mehndi &amp; Birthday</h2>
          </div>
          <Link className="text-link" href="/invitations">
            Explore all 80+ invitation suites →
          </Link>
        </div>
        <div className="template-grid">
          {featuredInvitations.map((template, index) => (
            <TemplateCard key={template.id} template={template} eager={index < 2} />
          ))}
        </div>
      </section>

      {/* Business & Product Ad Banners Showcase */}
      {featuredAdBanners.length > 0 ? (
        <section className="content-section" id="ad-banners">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Business &amp; E-Commerce · 16:9, 1:1 &amp; Stories</p>
              <h2>Ad Banners &amp; Product Promo Templates</h2>
            </div>
            <Link className="text-link" href="/ad-banner-maker">
              Explore all {adBannerTemplates.length} ad &amp; product banners →
            </Link>
          </div>
          <div className="template-grid">
            {featuredAdBanners.map((template) => (
              <TemplateCard key={template.id} template={template} />
            ))}
          </div>
        </section>
      ) : null}

      {/* Animated Video Greeting Cards Showcase */}
      <section className="content-section" id="video-cards">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Playable link · All {categories.length} occasions</p>
            <h2>Animated Video Greeting Cards</h2>
          </div>
          <Link className="text-link" href="/videos">
            Explore all {VIDEO_TEMPLATES.length} animated video cards →
          </Link>
        </div>
        <div className="template-grid">
          {featuredVideos.map((template) => (
            <VideoTemplateCard key={template.id} template={template} />
          ))}
        </div>
      </section>


      {/* Animated Sorry Card promo */}
      <section className="content-section" id="sorry-card">
        <div className="sorry-promo">
          <div>
            <p className="eyebrow">New · Interactive link</p>
            <h2>Send a sorry card they can&apos;t say no to</h2>
            <p>
              Write your apology, share the link, and watch the No button run away until they
              accept. Free, no sign-up, made for WhatsApp.
            </p>
          </div>
          <Link className="button button-primary" href="/sorry">
            Create a sorry card
          </Link>
        </div>
      </section>

      <div className="page-width">
        <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME} format="horizontal" />
      </div>

      {/* Filterable 25 Occasions Browser */}
      <section className="content-section" id="occasions">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{categories.length} complete collections</p>
            <h2>Browse cards by occasion</h2>
          </div>
          <p>
            Every collection features 20 handcrafted designs (Portrait, Square, Landscape &amp;
            Fine-Art) plus its own animated video card.
          </p>
        </div>
        <CategoryBrowser
          items={templatesByCategory.map(({ category, templates }, index) => {
            const portraitPhoto = templates.filter(
              (t) => Boolean(t.photoWindow) && t.height > t.width,
            );
            const previewTemplate =
              portraitPhoto[index % Math.max(1, portraitPhoto.length)] ?? templates[0] ?? null;
            return {
              category: { slug: category.slug, name: category.name, event: category.event },
              previewTemplate,
              count: templates.length,
            };
          })}
        />
      </section>

      {/* How It Works — 3 Simple Steps */}
      <section className="content-section soft-section steps-section">
        <p className="eyebrow">Fast &amp; effortless</p>
        <h2>How QuickCard works</h2>
        <ol className="steps-grid">
          <li>
            <span>01</span>
            <h3>Choose a card or animated video</h3>
            <p>
              Pick from {totalTemplates}+ static photo &amp; art templates or{" "}
              {VIDEO_TEMPLATES.length} animated video cards across all {categories.length}{" "}
              occasions.
            </p>
          </li>
          <li>
            <span>02</span>
            <h3>Personalise live on your device</h3>
            <p>
              Edit the greeting, recipient name, message, font, and fit your photo with zoom &amp;
              pan — nothing ever leaves your browser.
            </p>
          </li>
          <li>
            <span>03</span>
            <h3>Download in HD or share a link</h3>
            <p>
              Export crisp PNG/JPG in 7 device resolutions up to 4K Print, or send a playable
              animated video link straight on WhatsApp.
            </p>
          </li>
        </ol>
      </section>

      {/* Popular Right Now */}
      <section className="content-section">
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

      {/* Card Wording Guides Preview */}
      <section className="content-section soft-section">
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
