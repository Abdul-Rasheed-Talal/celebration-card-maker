import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { getContactEmail, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Read how QuickCard protects your privacy, processes photos locally in your browser, and handles cookies and Google AdSense advertising.",
  alternates: { canonical: "/privacy-policy/" },
};

export default function PrivacyPolicyPage() {
  const email = getContactEmail();
  return (
    <article className="content-section content-page legal-page">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]} />
      <p className="eyebrow">Privacy</p>
      <h1>Privacy Policy</h1>
      <p className="legal-updated">Last updated: December 2026</p>

      <p>
        At {SITE_NAME}, respecting your privacy is built into how the tool works. This Privacy
        Policy explains what information is (and is not) collected when you visit our website and
        use our greeting card editor.
      </p>

      <h2>1. Card text and photos stay on your device</h2>
      <p>
        All personalisation — including recipient names, greeting messages, dates, font choices,
        and any photo you select from your phone or computer — happens entirely inside your own
        web browser. {SITE_NAME} does <strong>not</strong> upload, transmit, store, or view your
        photos or card text on any server. Downloaded PNG and JPG files are generated locally on
        your device.
      </p>

      <h2>2. Log data and basic site analytics</h2>
      <p>
        When you browse {SITE_NAME}, our hosting provider and optional privacy-focused analytics
        (such as Google Analytics with IP anonymisation, when enabled) may record standard
        non-identifying technical information such as pages visited, browser type, device type,
        referring URL, and approximate country. We use this aggregate data solely to improve site
        speed, fix errors, and understand which card occasions are most helpful.
      </p>

      <h2>3. Advertising and Google AdSense</h2>
      <p>
        To keep {SITE_NAME} 100% free with no watermarks or subscriptions, we may display
        advertisements served by Google AdSense and its certified advertising partners. Third-party
        vendors, including Google, use cookies to serve ads based on a visitor&apos;s prior visits to
        this website or other websites on the internet.
      </p>
      <p>
        Google&apos;s use of advertising cookies enables it and its partners to serve ads to you
        based on your visit to {SITE_NAME} and/or other sites on the internet. You may opt out of
        personalised advertising at any time by visiting{" "}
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
        . For more details, please review our <Link href="/cookie-policy">Cookie Policy</Link>.
      </p>

      <h2>4. Your privacy rights (GDPR, UK GDPR &amp; CCPA)</h2>
      <p>
        Depending on your location, you have the right to request access to, correction of, or
        deletion of any personal data held about you, and to opt out of personalised advertising or
        non-essential cookies. Because {SITE_NAME} does not require user accounts and does not store
        uploaded photos or card messages on our servers, we hold no personal card content for you.
        You can manage cookie choices through your browser settings or our cookie notice.
      </p>

      <h2>5. Children&apos;s privacy</h2>
      <p>
        {SITE_NAME} does not knowingly collect personally identifiable information from children
        under 13 (or the applicable age of digital consent in your jurisdiction). If you believe a
        child has sent us personal information via email, please contact us and we will delete it
        promptly.
      </p>

      <h2>6. External links</h2>
      <p>
        Our site may contain links to third-party services (such as social sharing apps like
        WhatsApp, Facebook, or X). We are not responsible for the privacy practices of external
        websites and encourage you to read their privacy policies.
      </p>

      <h2>7. Changes to this policy &amp; contact</h2>
      <p>
        We may update this Privacy Policy periodically as the tool evolves. Changes take effect
        when posted on this page with an updated date. If you have questions about privacy, please
        email us at <a href={`mailto:${email}`}>{email}</a> or visit our{" "}
        <Link href="/contact">Contact page</Link>.
      </p>
    </article>
  );
}
