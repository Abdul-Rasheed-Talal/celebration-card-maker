import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import LegalNav from "@/components/layout/LegalNav";
import { getContactEmail, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Read how QuickCard protects your privacy, processes photos and videos locally in your browser, and handles cookies and Google AdSense advertising.",
  alternates: { canonical: "/privacy-policy/" },
};

export default function PrivacyPolicyPage() {
  const email = getContactEmail();
  return (
    <article className="content-section content-page legal-page">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]} />
      <p className="eyebrow">Privacy</p>
      <h1>Privacy Policy</h1>
      <p className="legal-updated">Last updated: December 2026 · Operated by Bytellia</p>

      <div className="legal-summary-box">
        <strong>Privacy at a glance</strong>
        <p>
          {SITE_NAME} runs inside your browser. Your photos, card messages, invitation details, and
          ad banner edits are <strong>never uploaded to or stored on our servers</strong>. No
          account or sign-up is required.
        </p>
      </div>

      <p>
        At {SITE_NAME} (<strong>quickcards.bytellia.com</strong>), respecting your privacy is built
        into how every tool works. This Privacy Policy explains what information is — and is not —
        collected when you visit our website and use our card, invitation, ad banner, video card,
        and interactive sorry card tools.
      </p>

      <h2>1. Photos, text &amp; videos stay on your device</h2>
      <p>
        All personalisation — including recipient names, greeting messages, venue details, product
        offers, font choices, uploaded photos, and audio clips — is processed locally inside your
        own web browser. {SITE_NAME} does <strong>not</strong> upload, transmit, store, or inspect
        your photos or custom card files on any server. Downloaded PNG, JPG, and WebM video files
        are generated directly on your device.
      </p>

      <h2>2. Shareable links (Video Cards &amp; Interactive Sorry Cards)</h2>
      <p>
        When you create a shareable link for an animated video card or interactive{" "}
        <Link href="/sorry">Sorry Card</Link>, the text you entered is encoded directly inside the
        URL link itself — it is not saved in a server database. Anyone who receives that link can
        view the text contained in the URL, so please avoid putting sensitive personal data inside
        shared links.
      </p>

      <h2>3. Log data and basic site analytics</h2>
      <p>
        When you browse {SITE_NAME}, our hosting and CDN provider (Cloudflare Pages) and optional
        privacy-focused analytics (such as Google Analytics with IP anonymisation, when enabled) may
        process standard non-identifying technical data such as pages visited, browser type, device
        category, referring URL, and approximate country. We use this aggregate data solely to keep
        the site fast, prevent abuse, fix bugs, and improve template quality.
      </p>

      <h2>4. Advertising and Google AdSense</h2>
      <p>
        To keep {SITE_NAME} 100% free with no watermarks or subscriptions, we may display
        advertisements served by Google AdSense and its certified advertising partners. Third-party
        vendors, including Google, use cookies to serve ads based on a visitor&apos;s prior visits
        to this website or other websites on the internet.
      </p>
      <p>
        You may opt out of personalised advertising at any time by visiting{" "}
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
        . For full cookie details, please see our <Link href="/cookie-policy">Cookie Policy</Link>.
      </p>

      <h2>5. Your privacy rights (GDPR, UK GDPR &amp; CCPA)</h2>
      <p>
        Depending on your location, you have the right to request access to, correction of, or
        deletion of any personal data held about you, and to opt out of personalised advertising or
        non-essential cookies. Because {SITE_NAME} does not require user accounts and does not store
        uploaded photos or card designs on our servers, we hold no personal card content for you.
        You can manage cookie choices through your browser settings or our cookie banner.
      </p>

      <h2>6. Children&apos;s privacy</h2>
      <p>
        {SITE_NAME} does not knowingly collect personally identifiable information from children
        under 13 (or the applicable age of digital consent in your jurisdiction). If you believe a
        child has emailed us personal information, please contact us and we will delete it promptly.
      </p>

      <h2>7. External links</h2>
      <p>
        Our site may contain links to third-party services (such as WhatsApp, Facebook, X, or
        advertisers). We are not responsible for the privacy practices of external websites and
        encourage you to review their policies.
      </p>

      <h2>8. Changes to this policy &amp; contact</h2>
      <p>
        We may update this Privacy Policy periodically as {SITE_NAME} grows. Updates take effect
        when posted on this page with a revised date. If you have any privacy questions, email us at{" "}
        <a href={`mailto:${email}`}>{email}</a> or visit our{" "}
        <Link href="/contact">Contact page</Link>.
      </p>

      <LegalNav current="/privacy-policy" />
    </article>
  );
}
