import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import LegalNav from "@/components/layout/LegalNav";
import { getContactEmail, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "Understand how QuickCard uses essential browser storage, optional analytics, and Google AdSense cookies, and how to control your preferences.",
  alternates: { canonical: "/cookie-policy/" },
};

export default function CookiePolicyPage() {
  const email = getContactEmail();
  return (
    <article className="content-section content-page legal-page">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cookie Policy" }]} />
      <p className="eyebrow">Cookies</p>
      <h1>Cookie Policy</h1>
      <p className="legal-updated">Last updated: December 2026 · Operated by Bytellia</p>

      <div className="legal-summary-box">
        <strong>Cookies at a glance</strong>
        <p>
          You can block or clear cookies anytime and still use every card, invitation, banner, and
          video editor on {SITE_NAME} without restriction.
        </p>
      </div>

      <p>
        This Cookie Policy explains how {SITE_NAME} (<strong>quickcards.bytellia.com</strong>) uses
        cookies and local browser storage when you visit our website, along with how you can manage
        or disable them.
      </p>

      <h2>1. What are cookies and local storage?</h2>
      <p>
        Cookies are small text files placed on your browser by websites you visit. Local storage is
        a browser feature used to remember simple interface preferences on your device without
        sending them to a server.
      </p>

      <h2>2. Categories we may use</h2>
      <ul>
        <li>
          <strong>Essential browser storage:</strong> Remembers your cookie banner choice and local
          editor preferences so we do not prompt you repeatedly.
        </li>
        <li>
          <strong>Performance &amp; security (Cloudflare):</strong> Our CDN provider may set
          strictly necessary security cookies to protect the site from automated abuse and ensure
          fast loading worldwide.
        </li>
        <li>
          <strong>Analytics cookies (optional):</strong> When Google Analytics is active, aggregate
          analytics help us understand popular occasions, page speed, and mobile usability so we can
          keep improving {SITE_NAME}.
        </li>
        <li>
          <strong>Advertising cookies (Google AdSense):</strong> When ads are active, Google and its
          certified partners may use cookies (such as NID or IDE) to display relevant ads, cap ad
          frequency, and measure ad performance so the tool stays 100% free.
        </li>
      </ul>

      <h2>3. How to manage or opt out</h2>
      <p>
        You can block, restrict, or delete cookies at any time through your browser settings
        (Chrome, Safari, Firefox, Edge). To opt out of personalised Google advertising across the
        web, visit{" "}
        <a
          href="https://www.google.com/settings/ads"
          target="_blank"
          rel="noopener noreferrer"
        >
          Google Ads Settings
        </a>{" "}
        or{" "}
        <a
          href="https://www.aboutads.info/choices/"
          target="_blank"
          rel="noopener noreferrer"
        >
          www.aboutads.info
        </a>
        . Disabling non-essential cookies will never stop you from personalising or downloading
        cards on {SITE_NAME}.
      </p>

      <h2>4. More information</h2>
      <p>
        Read our full <Link href="/privacy-policy">Privacy Policy</Link> or contact us at{" "}
        <a href={`mailto:${email}`}>{email}</a> with any questions.
      </p>

      <LegalNav current="/cookie-policy" />
    </article>
  );
}
