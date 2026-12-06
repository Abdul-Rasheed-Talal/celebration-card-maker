import Link from "next/link";
import type { CardCategory } from "@/lib/types";

export default function Header({ categories }: { categories: CardCategory[] }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" href="/" aria-label="QuickCard home">
          Quick<span>Card</span>
        </Link>
        <nav className="category-nav" aria-label="Card categories">
          {categories.map((category) => (
            <Link key={category.slug} href={`/${category.slug}`}>
              {category.event}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
