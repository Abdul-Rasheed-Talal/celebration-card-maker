import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: `About ${SITE_NAME}`,
  description:
    "Learn about QuickCard — a fast, private, 100% free online greeting card maker built for mobile and desktop.",
  alternates: { canonical: "/about/" },
};

export default function AboutPage() {
  return (
    <article className="content-section content-page legal-page">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />
      <p className="eyebrow">About {SITE_NAME}</p>
      <h1>Personal greeting cards, made effortlessly in your browser</h1>

      <p>
        {SITE_NAME} was created with a simple goal: make it easy for anyone to design a thoughtful,
        clean, print-ready greeting card in under a minute — without paying for subscriptions,
        creating an account, fighting watermarks, or uploading family photos to an unknown server.
      </p>

      <h2>What makes {SITE_NAME} different</h2>
      <ul>
        <li>
          <strong>100% private by design:</strong> Your photos and messages never leave your
          browser. Every card is composed and exported locally on your own device.
        </li>
        <li>
          <strong>Studio stationery aesthetics:</strong> We craft 598+ original templates across 34
          global occasions — from birthdays, weddings, and anniversaries to Eid, Diwali, Christmas,
          graduation, and everyday care.
        </li>
        <li>
          <strong>Precision photo fitting:</strong> Whether you upload a vertical selfie or a wide
          family portrait, our photo frames let you fill or fit, focus on faces, zoom, rotate, and
          pan smoothly on any screen.
        </li>
        <li>
          <strong>Built for mobile first:</strong> Design on your phone and share your HD
          1080×1440 card directly to WhatsApp, Messages, or email in seconds.
        </li>
      </ul>

      <h2>Ready to create a card?</h2>
      <p>
        Browse all <Link href="/#occasions">34 card occasions</Link> or explore our{" "}
        <Link href="/guides">greeting card wording guides</Link> for heartfelt message inspiration.
      </p>
    </article>
  );
}
