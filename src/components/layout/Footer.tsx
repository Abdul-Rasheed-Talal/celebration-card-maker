import Link from "next/link";
import { getContactEmail, OCCASION_GROUPS, SITE_NAME } from "@/lib/site";
import type { NavCategory } from "@/lib/types";

export default function Footer({ categories }: { categories: NavCategory[] }) {
  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  const celebrations =
    OCCASION_GROUPS.find((g) => g.key === "celebrations")?.slugs
      .map((s) => bySlug.get(s))
      .filter((c): c is NavCategory => Boolean(c)) ?? [];
  const holidays =
    OCCASION_GROUPS.find((g) => g.key === "holidays")?.slugs
      .map((s) => bySlug.get(s))
      .filter((c): c is NavCategory => Boolean(c)) ?? [];
  const everyday = [
    ...(OCCASION_GROUPS.find((g) => g.key === "milestones")?.slugs ?? []),
    ...(OCCASION_GROUPS.find((g) => g.key === "care")?.slugs ?? []),
  ]
    .map((s) => bySlug.get(s))
    .filter((c): c is NavCategory => Boolean(c));

  const email = getContactEmail();

  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-brand-col">
          <Link className="brand" href="/">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 28 28" width="22" height="22" fill="none">
                <rect width="28" height="28" rx="8" fill="#0F6B62" />
                <rect x="6" y="8" width="16" height="12" rx="1.8" fill="#FFFDF8" />
                <path d="M6.5 9 14 15 21.5 9" stroke="#C9A227" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span>
              Quick<span className="brand-accent">Card</span>
            </span>
          </Link>
          <p className="footer-tagline">
            Free, private greeting card maker for life&apos;s celebrations and everyday moments.
            Your text and photos stay in your browser and are never uploaded.
          </p>
          <p className="footer-contact-line">
            Support: <a href={`mailto:${email}`}>{email}</a>
          </p>
        </div>

        <nav className="footer-col" aria-label="Celebration cards">
          <h3>Celebrations</h3>
          <ul>
            {celebrations.map((cat) => (
              <li key={cat.slug}>
                <Link href={`/${cat.slug}`}>{cat.name}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="footer-col" aria-label="Holiday and festival cards">
          <h3>Holidays &amp; Festivals</h3>
          <ul>
            {holidays.map((cat) => (
              <li key={cat.slug}>
                <Link href={`/${cat.slug}`}>{cat.name}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="footer-col" aria-label="Milestones and everyday cards">
          <h3>Milestones &amp; Care</h3>
          <ul>
            {everyday.map((cat) => (
              <li key={cat.slug}>
                <Link href={`/${cat.slug}`}>{cat.name}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="footer-col" aria-label="Company and legal links">
          <h3>Invitations &amp; Legal</h3>
          <ul>
            <li><Link href="/invitations">All Invitation Cards</Link></li>
            <li><Link href="/wedding-invitations">Wedding &amp; Nikah Invites</Link></li>
            <li><Link href="/dholki-invitations">Dholki Invitations</Link></li>
            <li><Link href="/mehndi-invitations">Mehndi Invitations</Link></li>
            <li><Link href="/birthday-invitations">Birthday Invitations</Link></li>
            <li><Link href="/ad-banner-maker">Ad &amp; Product Banners</Link></li>
            <li><Link href="/videos">Animated Video Cards</Link></li>
            <li><Link href="/sorry">Animated Sorry Card</Link></li>
            <li><Link href="/guides">Wording Guides</Link></li>
            <li><Link href="/about">About {SITE_NAME}</Link></li>
            <li><Link href="/contact">Contact Us</Link></li>
            <li><Link href="/privacy-policy">Privacy Policy</Link></li>
            <li><Link href="/terms">Terms of Use</Link></li>
            <li><Link href="/cookie-policy">Cookie Policy</Link></li>
            <li><Link href="/disclaimer">Disclaimer</Link></li>
          </ul>
        </nav>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} {SITE_NAME}. All rights reserved.</p>
        <p>100% free · No watermark · Browser-only photo processing</p>
      </div>
    </footer>
  );
}
