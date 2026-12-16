import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { getContactEmail, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms of Use governing QuickCard's free online greeting card templates, editor, and downloadable images.",
  alternates: { canonical: "/terms/" },
};

export default function TermsPage() {
  const email = getContactEmail();
  return (
    <article className="content-section content-page legal-page">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Terms of Use" }]} />
      <p className="eyebrow">Terms</p>
      <h1>Terms of Use</h1>
      <p className="legal-updated">Last updated: December 2026</p>

      <p>
        Welcome to {SITE_NAME}. By accessing or using our website and card-making tools, you agree
        to be bound by these Terms of Use. If you do not agree with any part of these terms, please
        do not use the service.
      </p>

      <h2>1. Permitted personal use</h2>
      <p>
        {SITE_NAME} provides a free, browser-based greeting card maker and original template
        designs. You are granted a non-exclusive, revocable licence to personalise, download,
        print, and share finished greeting cards for personal, non-commercial use (such as sending
        wishes to family, friends, neighbours, or colleagues).
      </p>

      <h2>2. Restrictions</h2>
      <p>You may not:</p>
      <ul>
        <li>
          Resell, redistribute, or package {SITE_NAME} blank templates or artwork as standalone
          stock graphics, printable packs, or competing card-maker templates.
        </li>
        <li>
          Use the tool to create unlawful, defamatory, harassing, hateful, or infringing content.
        </li>
        <li>
          Attempt to scrape, overload, reverse-engineer, or disrupt the website or its
          infrastructure.
        </li>
      </ul>

      <h2>3. Your photos and messages</h2>
      <p>
        You retain full ownership of any text and photos you add to a card. You are solely
        responsible for ensuring you have the right to use any photo or text you include. Because
        all editing happens locally in your browser, {SITE_NAME} does not store or moderate your
        downloaded cards.
      </p>

      <h2>4. Intellectual property</h2>
      <p>
        All site code, branding, wording guides, and original card template artwork on {SITE_NAME}{" "}
        are protected by applicable copyright and intellectual property laws.
      </p>

      <h2>5. Third-party advertisements and links</h2>
      <p>
        {SITE_NAME} may display third-party advertisements (including Google AdSense) and links to
        external websites. We do not endorse or assume responsibility for third-party products,
        services, or content.
      </p>

      <h2>6. Disclaimer of warranties &amp; limitation of liability</h2>
      <p>
        {SITE_NAME} is provided on an “as is” and “as available” basis without warranties of any
        kind, express or implied. To the fullest extent permitted by law, {SITE_NAME} shall not be
        liable for any indirect, incidental, or consequential damages arising from your use of the
        site or inability to download a file.
      </p>

      <h2>7. Updates &amp; contact</h2>
      <p>
        We may revise these Terms of Use from time to time. Continued use of {SITE_NAME} after
        changes are posted constitutes acceptance of the revised terms. Questions may be directed to{" "}
        <a href={`mailto:${email}`}>{email}</a> or via our{" "}
        <Link href="/contact">Contact page</Link>.
      </p>
    </article>
  );
}
