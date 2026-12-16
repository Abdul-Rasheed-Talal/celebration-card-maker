import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { getContactEmail, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Disclaimer",
  description:
    "General information, template usage, and third-party advertising disclaimer for QuickCard.",
  alternates: { canonical: "/disclaimer/" },
};

export default function DisclaimerPage() {
  const email = getContactEmail();
  return (
    <article className="content-section content-page legal-page">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Disclaimer" }]} />
      <p className="eyebrow">Legal</p>
      <h1>Disclaimer</h1>
      <p className="legal-updated">Last updated: December 2026</p>

      <h2>General information</h2>
      <p>
        All greeting card templates, message ideas, and wording guides published on {SITE_NAME} are
        provided in good faith for general personal and celebratory use. While we strive to keep
        every template accurate, crisp, and accessible across modern devices, we make no warranty
        regarding uninterrupted availability or print output on third-party printers.
      </p>

      <h2>User-generated card content</h2>
      <p>
        Because {SITE_NAME} runs locally inside your browser without uploading user content,
        {SITE_NAME} does not review, endorse, or hold responsibility for any custom text or images
        added by visitors to their downloaded cards.
      </p>

      <h2>Advertising disclosure</h2>
      <p>
        {SITE_NAME} may display third-party advertisements (such as Google AdSense) to fund hosting
        and keep the card maker free without watermarks. Ads are clearly separated from the card
        editor and do not represent personal endorsements by {SITE_NAME}.
      </p>

      <h2>Contact</h2>
      <p>
        If you have questions regarding this disclaimer or wish to report an issue, email{" "}
        <a href={`mailto:${email}`}>{email}</a> or visit our <Link href="/contact">Contact page</Link>.
      </p>
    </article>
  );
}
