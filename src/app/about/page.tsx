import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import LegalNav from "@/components/layout/LegalNav";
import { getContactEmail, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: `About ${SITE_NAME}`,
  description:
    "Learn about QuickCard by Bytellia — a fast, private, 100% free online studio for greeting cards, event invitations, ad banners, and animated video cards.",
  alternates: { canonical: "/about/" },
};

export default function AboutPage() {
  const email = getContactEmail();
  return (
    <article className="content-section content-page legal-page">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />
      <p className="eyebrow">About {SITE_NAME}</p>
      <h1>Studio-quality cards, invitations &amp; ad banners — built privately in your browser</h1>

      <p>
        {SITE_NAME} (operated by <strong>Bytellia</strong> at{" "}
        <Link href="/">quickcards.bytellia.com</Link>) was built around one simple belief: designing
        a heartfelt birthday card, a luxury wedding or mehndi invite, or a crisp product promo
        banner shouldn&apos;t require paid subscriptions, sign-up walls, ugly watermarks, or
        uploading private family photos to unknown servers.
      </p>

      <div className="about-stats-grid" aria-label="QuickCard highlights">
        <div className="about-stat-card">
          <strong>600+</strong>
          <span>Free Templates</span>
        </div>
        <div className="about-stat-card">
          <strong>34</strong>
          <span>Occasions &amp; Ads</span>
        </div>
        <div className="about-stat-card">
          <strong>26</strong>
          <span>Video Cards</span>
        </div>
        <div className="about-stat-card">
          <strong>100%</strong>
          <span>On-Device Privacy</span>
        </div>
      </div>

      <h2>Everything you can create on {SITE_NAME}</h2>
      <div className="about-pillars-grid">
        <div className="about-pillar-card">
          <h3>Greeting Cards for Every Moment</h3>
          <p>
            Portrait, square, widescreen, and museum-inspired designs for birthdays, anniversaries,
            weddings, Eid, Ramadan, Christmas, Diwali, graduation, thank-you notes, and everyday
            care.
          </p>
        </div>
        <div className="about-pillar-card">
          <h3>Event Invitation Suites</h3>
          <p>
            Ready-made invitations for weddings, nikah, dholki, mehndi, engagements, birthday
            parties, and Eid iftars — with editable date, time, venue, and RSVP fields.
          </p>
        </div>
        <div className="about-pillar-card">
          <h3>Ad &amp; Product Promo Banners</h3>
          <p>
            20 studio-grade commercial templates for shops, restaurants, salons, real estate,
            courses, and online brands in 16:9 web, 1:1 Instagram, and 9:16 story formats.
          </p>
        </div>
        <div className="about-pillar-card">
          <h3>Animated Video &amp; Sorry Cards</h3>
          <p>
            Create playable animated video cards with photos and music, or send an interactive
            apology card via a shareable link made for WhatsApp and Messages.
          </p>
        </div>
      </div>

      <h2>How we keep {SITE_NAME} free &amp; private</h2>
      <ul>
        <li>
          <strong>Zero server uploads for your photos:</strong> Every card, invitation, banner, and
          video clip is composed directly inside your browser. Your family and product photos never
          leave your device.
        </li>
        <li>
          <strong>HD exports for every screen:</strong> Download crisp, unwatermarked PNG or JPG
          files across 7 presets — from WhatsApp and Instagram Stories to 4K home printing.
        </li>
        <li>
          <strong>Ad-supported, never paywalled:</strong> Non-intrusive advertising helps cover
          hosting and template creation so the editor stays completely free for everyone.
        </li>
      </ul>

      <h2>Start creating or say hello</h2>
      <p>
        Have a template idea or feedback for our design team? Email us anytime at{" "}
        <a href={`mailto:${email}`}>{email}</a> or visit our{" "}
        <Link href="/contact">Contact page</Link>.
      </p>

      <div className="about-cta-row">
        <Link className="button button-primary" href="/#occasions">
          Browse All 34 Categories
        </Link>
        <Link className="button button-secondary" href="/ad-banner-maker">
          Try Ad Banner Maker
        </Link>
        <Link className="button button-secondary" href="/guides">
          Wording Guides
        </Link>
      </div>

      <LegalNav current="/about" />
    </article>
  );
}
