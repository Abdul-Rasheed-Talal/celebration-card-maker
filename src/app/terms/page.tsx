import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import LegalNav from "@/components/layout/LegalNav";
import { getContactEmail, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms of Use governing QuickCard's free greeting card templates, invitations, ad banner maker, video cards, and downloadable exports.",
  alternates: { canonical: "/terms/" },
};

export default function TermsPage() {
  const email = getContactEmail();
  return (
    <article className="content-section content-page legal-page">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Terms of Use" }]} />
      <p className="eyebrow">Terms</p>
      <h1>Terms of Use</h1>
      <p className="legal-updated">Last updated: December 2026 · Operated by Bytellia</p>

      <div className="legal-summary-box">
        <strong>Usage licence at a glance</strong>
        <p>
          You can freely personalise, download, print, and share finished greeting cards and
          invitations — and use finished <Link href="/ad-banner-maker">Ad Banner Maker</Link>{" "}
          exports to promote your own business or products. Please do not resell our blank templates
          as stock packs or competing template tools.
        </p>
      </div>

      <p>
        Welcome to {SITE_NAME} (<strong>quickcards.bytellia.com</strong>), operated by Bytellia. By
        accessing or using our website and browser-based design tools, you agree to these Terms of
        Use. If you do not agree, please discontinue use of the site.
      </p>

      <h2>1. Permitted personal &amp; business marketing use</h2>
      <p>
        {SITE_NAME} grants you a free, non-exclusive, revocable licence to personalise, download,
        print, and share finished designs created with our tools:
      </p>
      <ul>
        <li>
          <strong>Greeting cards, invitations, video &amp; sorry cards:</strong> Free for personal
          celebrations, family sharing, WhatsApp, social posts, and home or local printing.
        </li>
        <li>
          <strong>Ad &amp; product banners:</strong> Finished banners exported from{" "}
          <Link href="/ad-banner-maker">Ad Banner Maker</Link> may be used to advertise your own
          shop, restaurant, brand, event, or social media promotions at no cost.
        </li>
      </ul>

      <h2>2. Restrictions</h2>
      <p>You may not:</p>
      <ul>
        <li>
          Resell, redistribute, or bundle {SITE_NAME} blank templates or source artwork as
          standalone stock graphics, printable packs, or competing card/banner-maker templates.
        </li>
        <li>
          Use {SITE_NAME} to create unlawful, fraudulent, defamatory, harassing, hateful, or
          copyright-infringing material.
        </li>
        <li>
          Scrape, mirror, overload, reverse-engineer, or disrupt the website or its hosting
          infrastructure.
        </li>
      </ul>

      <h2>3. Your photos, text &amp; music</h2>
      <p>
        You retain full ownership of any text, photos, or audio you add inside the editor. You are
        solely responsible for ensuring you hold the right to use any uploaded media. Because all
        editing occurs locally in your browser, {SITE_NAME} does not store or moderate your
        downloaded exports.
      </p>

      <h2>4. Intellectual property</h2>
      <p>
        All website code, branding, wording guides, editorial copy, and original template designs on{" "}
        {SITE_NAME} are protected by applicable copyright and intellectual property laws.
      </p>

      <h2>5. Third-party advertisements and links</h2>
      <p>
        {SITE_NAME} may display third-party advertisements (including Google AdSense) and links to
        external websites. We do not endorse or assume responsibility for third-party products,
        services, or external content.
      </p>

      <h2>6. Disclaimer of warranties &amp; limitation of liability</h2>
      <p>
        {SITE_NAME} is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis
        without warranties of any kind, express or implied. To the fullest extent permitted by law,{" "}
        {SITE_NAME} and Bytellia shall not be liable for any indirect, incidental, or consequential
        damages arising from your use of the site or inability to export a file.
      </p>

      <h2>7. Updates &amp; contact</h2>
      <p>
        We may revise these Terms of Use periodically. Continued use of {SITE_NAME} after updates
        are published constitutes acceptance of the revised terms. For questions, email{" "}
        <a href={`mailto:${email}`}>{email}</a> or visit our{" "}
        <Link href="/contact">Contact page</Link>.
      </p>

      <LegalNav current="/terms" />
    </article>
  );
}
