import Link from "next/link";
import type { CardCategory } from "@/lib/types";

export default function Footer({ categories }: { categories: CardCategory[] }) {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <Link className="brand" href="/">
            Quick<span>Card</span>
          </Link>
          <p>Free, personal cards made for the moments that matter.</p>
        </div>
        <nav className="footer-links" aria-label="Footer">
          {categories.map((category) => (
            <Link key={category.slug} href={`/${category.slug}`}>
              {category.name}
            </Link>
          ))}
          <Link href="/about">About</Link>
          <Link href="/guides">Guides</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
      </div>
      <p className="copyright">© {new Date().getFullYear()} QuickCard</p>
    </footer>
  );
}
