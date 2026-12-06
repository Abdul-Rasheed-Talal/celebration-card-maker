import Link from "next/link";

export default function ComingSoon({ title }: { title: string }) {
  return (
    <section className="content-section content-page">
      <p className="eyebrow">{title}</p>
      <h1>Coming soon</h1>
      <p>This part of QuickCard is reserved for a future release.</p>
      <Link className="button button-secondary" href="/">Back to cards</Link>
    </section>
  );
}
