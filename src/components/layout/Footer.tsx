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


const SOCIALS = [
  { label: "Bytellia on Instagram", href: "https://www.instagram.com/bytelliahq", path: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 0 1 12 7.5Zm0 2A2.5 2.5 0 1 0 14.5 12 2.5 2.5 0 0 0 12 9.5ZM17.6 5.2a1.1 1.1 0 1 1-1.1 1.1 1.1 1.1 0 0 1 1.1-1.1Z" },
  { label: "Bytellia on Threads", href: "https://www.threads.net/@bytelliahq", path: "M12 2a10 10 0 1 0 10 10h-2.2A7.8 7.8 0 1 1 12 4.2c2.4 0 4.4 1 5.7 2.7l1.7-1.4A10 10 0 0 0 12 2Zm3.9 7.1c-.9-.6-2-.9-3.2-.9-2.9 0-5 1.9-5 4.5s2.1 4.5 5 4.5c1.5 0 2.8-.5 3.7-1.4.3.9.5 1.7.5 2.5h2.2c0-1.2-.3-2.4-.8-3.5.5-.8.8-1.8.8-2.8h-2.2c0 .6-.1 1.1-.4 1.6-.6-.6-1.3-1.1-2.1-1.5l1.5-3Zm-3.2 1.3c.7 0 1.3.2 1.9.5l-1.3 2.6c-.4-.1-.8-.2-1.2-.2-.9 0-1.5.5-1.5 1.2s.6 1.2 1.5 1.2c.5 0 .9-.1 1.3-.4l.7 1.4c-.6.4-1.3.6-2 .6-1.7 0-2.9-1-2.9-2.4s1.2-2.4 2.9-2.4c.2 0 .4 0 .6.1l.8-1.6c-.3-.1-.6-.2-.9-.2-.9 0-1.7.3-2.3.8l-1.3-1.5c1-.8 2.2-1.2 3.6-1.2Z" },
  { label: "Bytellia on X", href: "https://x.com/bytelliahq", path: "M17.9 3H21l-6.8 7.8L22.2 21h-6.3l-4.9-6.4L5.4 21H2.2l7.3-8.3L2 3h6.4l4.4 5.9L17.9 3Zm-1.1 16.1h1.7L7.6 4.8H5.8l11 14.3Z" },
  { label: "Bytellia on GitHub", href: "https://github.com/bytelliahq", path: "M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.2-4.6-1.1-4.6-4.9 0-1.1.4-2 1-2.7-.1-.2-.4-1.2.1-2.6 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.6.6.7 1 1.6 1 2.7 0 3.8-2.4 4.7-4.6 4.9.4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2Z" },
  { label: "Bytellia on YouTube", href: "https://www.youtube.com/@bytelliahq", path: "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.3 5 12 5 12 5s-6.3 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8c1.5.4 7.8.4 7.8.4s6.3 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15.2V8.8L15.5 12 10 15.2Z" },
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
              <svg viewBox="0 0 48 48" width="26" height="26" fill="none" role="img" aria-hidden="true">
                <rect width="48" height="48" rx="10" fill="#0A0A0A" />
                <rect x="8" y="7" width="7" height="34" rx="2" fill="#FAFAF9" />
                <rect x="19" y="7" width="17" height="13" rx="3" fill="#A3E635" />
                <rect x="17" y="24" width="20" height="17" rx="3" fill="#FAFAF9" />
              </svg>
            </span>
            <span>
              quick<span className="brand-accent">cards</span>
            </span>
          </Link>
          <p className="footer-tagline">
            600+ free greeting cards, luxury event invitations, studio ad banners, and animated
            video cards — personalised privately inside your browser with zero watermarks.
          </p>
          <ul className="footer-trust-pills" aria-label="QuickCards guarantees">
            <li>100% Free</li>
            <li>No Watermark</li>
            <li>Browser-Only Privacy</li>
          </ul>
          <p className="footer-contact-line">
            Support: <a href={`mailto:${email}`}>{email}</a>
          </p>
          <ul className="footer-socials" aria-label="Bytellia on social media">
            {SOCIALS.map((social) => (
              <li key={social.href}>
                <a href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.label}>
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                    <path d={social.path} />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
          <p className="footer-social-handle">@bytelliahq</p>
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
            <li><a href="https://bytellia.com" target="_blank" rel="noopener noreferrer">Bytellia</a></li>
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
