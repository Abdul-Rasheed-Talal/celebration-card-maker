import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import ContactHelper from "@/components/layout/ContactHelper";
import LegalNav from "@/components/layout/LegalNav";
import { getContactEmail, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: `Contact ${SITE_NAME}`,
  description:
    "Contact QuickCard by Bytellia with template requests, mobile or download bug reports, business questions, or privacy inquiries.",
  alternates: { canonical: "/contact/" },
};

export default function ContactPage() {
  const email = getContactEmail();
  return (
    <article className="content-section content-page legal-page">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
      <p className="eyebrow">Contact &amp; Support</p>
      <h1>Get in touch with the {SITE_NAME} team</h1>
      <p>
        Want to request a new card occasion or ad banner style, report a display issue on your
        phone, or ask a privacy or copyright question? We read every message personally.
      </p>

      <div className="contact-direct-box">
        <strong>Direct support email:</strong>{" "}
        <a href={`mailto:${email}`}>{email}</a>
        <p>Operated by Bytellia · Typical response time: within 1–2 business days.</p>
      </div>

      <div className="contact-reasons-grid">
        <div className="contact-reason-card">
          <h3>Request New Templates</h3>
          <p>
            Need a specific celebration, regional invitation, or business ad niche? Tell us the
            occasion and preferred layout (portrait, square, or landscape).
          </p>
        </div>
        <div className="contact-reason-card">
          <h3>Report a Bug or Export Issue</h3>
          <p>
            Include the template name, your device (e.g. iPhone Safari or Android Chrome), and what
            happened so we can fix it fast.
          </p>
        </div>
        <div className="contact-reason-card">
          <h3>Privacy &amp; Copyright</h3>
          <p>
            Questions about GDPR/CCPA rights, Google AdSense cookies, or intellectual property are
            prioritised directly by our team.
          </p>
        </div>
        <div className="contact-reason-card">
          <h3>Partnerships &amp; Feedback</h3>
          <p>
            Have ideas to make {SITE_NAME} faster or easier to use? We love hearing from small
            businesses, designers, and everyday card makers.
          </p>
        </div>
      </div>

      <h2>Send us a message</h2>
      <ContactHelper email={email} />

      <h2>Quick answers before you write</h2>
      <ul>
        <li>
          <strong>Where are my uploaded photos stored?</strong> Nowhere on our servers — all photos
          and text stay 100% in your browser. See our{" "}
          <Link href="/privacy-policy">Privacy Policy</Link>.
        </li>
        <li>
          <strong>Can I use Ad Banner Maker templates for my shop or Instagram?</strong> Yes! You
          may use finished banners to promote your own business, restaurant, or products. See our{" "}
          <Link href="/terms">Terms of Use</Link>.
        </li>
        <li>
          <strong>Need help writing a card message?</strong> Explore our{" "}
          <Link href="/guides">Wording Guides</Link> for ready-to-copy wishes.
        </li>
      </ul>

      <LegalNav current="/contact" />
    </article>
  );
}
