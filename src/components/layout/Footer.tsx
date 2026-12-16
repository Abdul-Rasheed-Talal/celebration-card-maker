import Link from "next/link";
import { getContactEmail, SITE_NAME } from "@/lib/site";
import type { NavCategory } from "@/lib/types";

const CELEBRATION_SLUGS = [
  "birthday-cards",
  "anniversary-cards",
  "wedding-cards",
  "engagement-cards",
  "valentines-day-cards",
  "mothers-day-cards",
  "fathers-day-cards",
  "graduation-cards",
  "thank-you-cards",
];

const HOLIDAY_CARE_SLUGS = [
  "eid-cards",
  "ramadan-cards",
  "christmas-cards",
  "diwali-cards",
  "new-year-cards",
  "thanksgiving-cards",
  "easter-cards",
  "get-well-cards",
  "sympathy-cards",
];

export default function Footer({ categories }: { categories: NavCategory[] }) {
  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  const celebrations = CELEBRATION_SLUGS.map((s) => bySlug.get(s)).filter(
    (c): c is NavCategory => Boolean(c),
  );
  const holidaysAndCare = HOLIDAY_CARE_SLUGS.map((s) => bySlug.get(s)).filter(
    (c): c is NavCategory => Boolean(c),
  );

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
                <path
                  d="M6.5 9 14 15 21.5 9"
                  stroke="#C9A227"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span>
              Quick<span className="brand-accent">Card</span>
            </span>
          </Link>
          <p className="footer-tagline">
            600+ free greeting cards, luxury event invitations, studio ad banners, and animated
            video cards — personalised privately inside your browser with zero watermarks.
          </p>
          <ul className="footer-trust-pills" aria-label="QuickCard guarantees">
            <li>100% Free</li>
            <li>No Watermark</li>
            <li>Browser-Only Privacy</li>
          </ul>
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

        <nav className="footer-col" aria-label="Holiday and everyday care cards">
          <h3>Holidays &amp; Care</h3>
          <ul>
            {holidaysAndCare.map((cat) => (
              <li key={cat.slug}>
                <Link href={`/${cat.slug}`}>{cat.name}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="footer-col" aria-label="Invitations, ad banners and creative tools">
          <h3>Invites, Ads &amp; Tools</h3>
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
          </ul>
        </nav>

        <nav className="footer-col" aria-label="Company and legal pages">
          <h3>Company &amp; Legal</h3>
          <ul>
            <li><Link href="/about">About {SITE_NAME}</Link></li>
            <li><Link href="/contact">Contact &amp; Support</Link></li>
            <li><Link href="/privacy-policy">Privacy Policy</Link></li>
            <li><Link href="/terms">Terms of Use</Link></li>
            <li><Link href="/cookie-policy">Cookie Policy</Link></li>
            <li><Link href="/disclaimer">Disclaimer</Link></li>
          </ul>
        </nav>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} {SITE_NAME} by Bytellia. All rights reserved.</p>
        <div className="footer-bottom-links" aria-label="Quick legal links">
          <Link href="/about">About</Link>
          <span aria-hidden="true">·</span>
          <Link href="/contact">Contact</Link>
          <span aria-hidden="true">·</span>
          <Link href="/privacy-policy">Privacy</Link>
          <span aria-hidden="true">·</span>
          <Link href="/terms">Terms</Link>
          <span aria-hidden="true">·</span>
          <Link href="/cookie-policy">Cookies</Link>
          <span aria-hidden="true">·</span>
          <Link href="/disclaimer">Disclaimer</Link>
        </div>
      </div>
    </footer>
  );
}
