import type { Metadata } from "next";
import Link from "next/link";
import InvitationsHubClient from "@/components/cards/InvitationsHubClient";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import { getCategories, getTemplates } from "@/lib/api-client";
import { getSiteUrl, INVITATION_SLUGS, SITE_NAME } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Free Online Invitation Card Maker — Wedding, Dholki, Mehndi & Birthday",
  description:
    "Create luxury ready-made digital invitations for Wedding, Nikah, Walima, Dholki, Mehndi, Birthday Party, Engagement, Baby Shower & Eid Iftar. Edit Event Title, Date, Time, Venue & RSVP — free HD download.",
  alternates: { canonical: "/invitations/" },
  openGraph: {
    title: "Free Online Invitation Card Maker — Wedding, Dholki, Mehndi & Birthday",
    description:
      "Design free luxury invitations with Mughal arches, marigold garlands, and editable Date, Time, Venue & RSVP.",
    url: "/invitations/",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "QuickCard free invitation card maker" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Online Invitation Card Maker | QuickCard",
    description: "Create luxury Wedding, Dholki, Mehndi & Birthday invitations free with no watermark.",
    images: ["/og-image.png"],
  },
};

export default async function InvitationsHubPage() {
  const categories = await getCategories();
  const knownInviteSet = new Set(INVITATION_SLUGS);
  const allWithTemplates = await Promise.all(
    categories.map(async (category) => ({
      category,
      templates: await getTemplates(category.slug),
    })),
  );

  // Automatically include all invitation categories (existing or newly added in Sanity)
  // plus any template marked isInvitation: true in another category.
  const groups = allWithTemplates
    .map(({ category, templates }) => {
      const isInviteCat =
        knownInviteSet.has(category.slug) || category.slug.endsWith("-invitations");
      const inviteTemplates = isInviteCat
        ? templates
        : templates.filter((t) => t.isInvitation === true);
      return {
        category: { slug: category.slug, name: category.name, event: category.event },
        templates: inviteTemplates,
      };
    })
    .filter((g) => g.templates.length > 0);

  const inviteCategories = groups.map((g) => g.category);
  const totalInvites = groups.reduce((sum, g) => sum + g.templates.length, 0);
  const siteUrl = getSiteUrl();

  return (
    <article className="content-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Free Online Event Invitation Card Maker",
          description:
            "Luxury ready-made digital invitations for Wedding, Nikah, Dholki, Mehndi, Birthday, Engagement, Baby Shower, and Eid Iftar.",
          url: `${siteUrl}/invitations/`,
          isPartOf: { "@type": "WebSite", name: SITE_NAME, url: `${siteUrl}/` },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
            { "@type": "ListItem", position: 2, name: "Invitation Cards", item: `${siteUrl}/invitations/` },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Invitation Card Collections",
          numberOfItems: inviteCategories.length,
          itemListElement: inviteCategories.map((cat, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: cat.name,
            url: `${siteUrl}/${cat.slug}/`,
          })),
        }}
      />

      <div className="content-section category-intro">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Invitation Cards" }]} />
        <p className="eyebrow">
          {totalInvites} ready-made designer invitations · Date, Time, Venue &amp; RSVP · Free
        </p>
        <h1>Free Online Invitation Card Maker</h1>
        <p className="category-short-lead">
          Pick a royal Mughal arch, floral vellum suite, or Art Deco design for your{" "}
          <strong>Wedding, Nikah, Walima, Dholki, Mehndi, Birthday Party, Engagement, Baby Shower,</strong>{" "}
          or <strong>Iftar Dinner</strong>. Edit every detail in seconds and download in HD for
          WhatsApp or 4K printing — completely free with no watermark.
        </p>
      </div>

      <div className="page-width">
        <InvitationsHubClient groups={groups} />
      </div>

      <section className="content-section steps-section">
        <p className="eyebrow">Ready in 60 seconds</p>
        <h2>How to customise your invitation card</h2>
        <ol className="steps-grid">
          <li>
            <span>01</span>
            <h3>Choose your event suite</h3>
            <p>
              Select a ready-made Dholki, Mehndi, Nikah, Walima, Birthday, or Baby Shower
              invitation — with or without a couple photo frame.
            </p>
          </li>
          <li>
            <span>02</span>
            <h3>Edit Date, Time, Venue &amp; RSVP</h3>
            <p>
              Tap any text directly on the invitation or use our dedicated Date, Venue, Dress Code,
              and Font Style controls.
            </p>
          </li>
          <li>
            <span>03</span>
            <h3>Send on WhatsApp or Print 4K</h3>
            <p>
              Download an unwatermarked HD PNG or JPG sized for WhatsApp, Phone Stories, Square
              posts, or studio printing.
            </p>
          </li>
        </ol>
      </section>

      <section className="content-section related-categories">
        <h2>Browse invitation collections</h2>
        <div className="text-link-row">
          {inviteCategories.map((cat) => (
            <Link key={cat.slug} href={`/${cat.slug}`}>
              {cat.name}
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
