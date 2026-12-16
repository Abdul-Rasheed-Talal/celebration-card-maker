import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { getContactEmail, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "Understand how QuickCard uses essential cookies, analytics, and Google AdSense advertising cookies, and how to manage your choices.",
  alternates: { canonical: "/cookie-policy/" },
};

export default function CookiePolicyPage() {
  const email = getContactEmail();
  return (
    <article className="content-section content-page legal-page">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cookie Policy" }]} />
      <p className="eyebrow">Cookies</p>
      <h1>Cookie Policy</h1>
      <p className="legal-updated">Last updated: December 2026</p>

      <p>
        This Cookie Policy explains how {SITE_NAME} uses cookies and browser storage when you visit
        our website, along with how you can control or disable them.
      </p>

      <h2>What are cookies?</h2>
      <p>
        Cookies are small text files stored on your browser by websites you visit. They help sites
        remember preferences, measure performance, and support free ad-funded services.
      </p>

      <h2>Types of cookies we may use</h2>
      <ul>
        <li>
          <strong>Essential storage:</strong> Stores your cookie preference choice locally in your
          browser so we do not ask you repeatedly.
        </li>
        <li>
          <strong>Analytics cookies (optional):</strong> When Google Analytics is active, cookies
          help us understand aggregate page views, popular card categories, and device performance
          so we can improve the tool.
        </li>
        <li>
          <strong>Advertising cookies (Google AdSense):</strong> When ads are active, Google and
          its certified partners may use cookies (such as the NID or IDE cookies) to show relevant
          advertisements, limit how often you see an ad, and measure ad effectiveness.
        </li>
      </ul>

      <h2>Managing or opting out of cookies</h2>
      <p>
        You can block or delete cookies at any time through your browser settings (Chrome, Safari,
        Firefox, Edge). To opt out of personalised Google advertising across the web, visit{" "}
        <a
          href="https://www.google.com/settings/ads"
          target="_blank"
          rel="noopener noreferrer"
        >
          Google Ads Settings
        </a>
        . Note that disabling cookies will not stop you from creating or downloading greeting cards
        on {SITE_NAME}.
      </p>

      <h2>More information</h2>
      <p>
        Read our full <Link href="/privacy-policy">Privacy Policy</Link> or contact us at{" "}
        <a href={`mailto:${email}`}>{email}</a> with any questions.
      </p>
    </article>
  );
}
