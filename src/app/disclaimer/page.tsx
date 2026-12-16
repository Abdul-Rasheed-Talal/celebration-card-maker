import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import LegalNav from "@/components/layout/LegalNav";
import { getContactEmail, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Disclaimer",
  description:
    "General information, browser export, user content, and third-party advertising disclaimer for QuickCard.",
  alternates: { canonical: "/disclaimer/" },
};

export default function DisclaimerPage() {
  const email = getContactEmail();
  return (
    <article className="content-section content-page legal-page">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Disclaimer" }]} />
      <p className="eyebrow">Legal</p>
      <h1>Disclaimer</h1>
      <p className="legal-updated">Last updated: December 2026 · Operated by Bytellia</p>

      <div className="legal-summary-box">
        <strong>Summary</strong>
        <p>
          {SITE_NAME} provides free browser-based design tools &ldquo;as is&rdquo;. You are
          responsible for checking spelling, dates, and colours before printing or sharing, and ads
          shown on the site are provided by third-party networks.
        </p>
      </div>

      <h2>1. General information &amp; print accuracy</h2>
      <p>
        All greeting card templates, event invitations, business ad banners, animated video cards,
        and wording guides on {SITE_NAME} are provided in good faith for personal and small-business
        creative use. While we test every template across modern phones and desktops, final colour
        rendering and print margins can vary depending on screen calibration, printer hardware, and
        paper stock. Please review your downloaded image carefully before commercial printing.
      </p>

      <h2>2. User-generated content</h2>
      <p>
        Because {SITE_NAME} processes photos, text, and audio locally inside your browser without
        uploading files to our servers, {SITE_NAME} and Bytellia do not review, endorse, or accept
        liability for custom messages, offers, prices, or images added by visitors to their
        downloaded cards or banners.
      </p>

      <h2>3. Advertising disclosure</h2>
      <p>
        {SITE_NAME} displays third-party advertisements (such as Google AdSense) to fund hosting,
        CDN bandwidth, and ongoing template creation so the tool remains free with no watermarks.
        Advertisements are clearly separated from the design canvas and do not constitute
        endorsements by {SITE_NAME}.
      </p>

      <h2>4. External websites</h2>
      <p>
        Links to third-party platforms (including social sharing apps and external resources) are
        provided for convenience. We have no control over the content, availability, or privacy
        policies of external sites.
      </p>

      <h2>5. Contact</h2>
      <p>
        If you have questions about this disclaimer or would like to report an error, email{" "}
        <a href={`mailto:${email}`}>{email}</a> or visit our{" "}
        <Link href="/contact">Contact page</Link>.
      </p>

      <LegalNav current="/disclaimer" />
    </article>
  );
}
