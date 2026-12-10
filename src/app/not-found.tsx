import Link from "next/link";

const QUICK_LINKS = [
  { href: "/birthday-cards", label: "Birthday Cards" },
  { href: "/anniversary-cards", label: "Anniversary Cards" },
  { href: "/wedding-cards", label: "Wedding Cards" },
  { href: "/eid-cards", label: "Eid Cards" },
  { href: "/thank-you-cards", label: "Thank You Cards" },
  { href: "/guides", label: "Wording Guides" },
];

export default function NotFound() {
  return (
    <section className="content-section state-page">
      <p className="eyebrow">404 · Page not found</p>
      <h1>We couldn&apos;t find that card or page</h1>
      <p className="state-copy">
        The link may have moved or been mistyped. You can jump straight into one of our popular
        free card collections below.
      </p>
      <div className="state-actions">
        <Link className="button button-primary" href="/">
          Back to Home
        </Link>
        <Link className="button button-secondary" href="/birthday-cards">
          Browse Birthday Cards
        </Link>
      </div>
      <div className="text-link-row state-links">
        {QUICK_LINKS.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
