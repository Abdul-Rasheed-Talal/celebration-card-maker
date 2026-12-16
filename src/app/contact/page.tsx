import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import ContactHelper from "@/components/layout/ContactHelper";
import { getContactEmail, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: `Contact ${SITE_NAME}`,
  description:
    "Contact QuickCard with feedback, new occasion template requests, bug reports, or privacy inquiries.",
  alternates: { canonical: "/contact/" },
};

export default function ContactPage() {
  const email = getContactEmail();
  return (
    <article className="content-section content-page legal-page">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
      <p className="eyebrow">Contact</p>
      <h1>Get in touch</h1>
      <p>
        Have a suggestion for a new card occasion, spotted a layout issue, or have a privacy or
        accessibility question? We would love to hear from you.
      </p>

      <div className="contact-direct-box">
        <strong>Direct email:</strong>{" "}
        <a href={`mailto:${email}`}>{email}</a>
        <p>We typically respond within 2 business days.</p>
      </div>

      <ContactHelper email={email} />

      <h2>Helpful quick links</h2>
      <ul>
        <li>
          <Link href="/privacy-policy">Privacy Policy</Link> — Learn how photos stay on your device.
        </li>
        <li>
          <Link href="/terms">Terms of Use</Link> — Personal use licence and guidelines.
        </li>
        <li>
          <Link href="/guides">Card Wording Guides</Link> — Message ideas for every occasion.
        </li>
      </ul>
    </article>
  );
}
