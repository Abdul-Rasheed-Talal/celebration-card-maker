import Link from "next/link";

const PAGES = [
  { href: "/about", label: "About QuickCard" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Use" },
  { href: "/cookie-policy", label: "Cookie Policy" },
  { href: "/disclaimer", label: "Disclaimer" },
];

export default function LegalNav({ current }: { current: string }) {
  return (
    <nav className="legal-nav-bar" aria-label="Company and policy pages">
      <p className="legal-nav-title">QuickCard Information &amp; Policies</p>
      <div className="legal-nav-links">
        {PAGES.map((page) => (
          <Link
            key={page.href}
            href={page.href}
            className={current === page.href ? "legal-nav-active" : undefined}
            aria-current={current === page.href ? "page" : undefined}
          >
            {page.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
