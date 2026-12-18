import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import CreatorForm from "@/components/interactive/CreatorForm";
import { encodeSorryPayload, SORRY_DEMO_PAYLOAD } from "@/lib/interactive-card";
import { getSiteUrl, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Free Animated Sorry Card Link — They Literally Can't Say No",
  description:
    "Create a free animated sorry card link in seconds. They open an envelope, read your apology, and the No button runs away until they accept. Share on WhatsApp — no sign-up, no app.",
  alternates: { canonical: "/sorry/" },
  openGraph: {
    title: "Free Animated Sorry Card Link — They Literally Can't Say No",
    description:
      "Send an animated sorry page where the No button dodges, shrinks and surrenders. Free, no sign-up, share on WhatsApp.",
    url: "/sorry/",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "QuickCard animated sorry card maker" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Animated Sorry Card Link — They Literally Can't Say No",
    description:
      "Write your apology, share the link, and watch the No button dodge until they accept. Free for WhatsApp.",
    images: ["/og-image.png"],
  },
};

const FAQS = [
  {
    q: "How does the sorry card link work?",
    a: "Write your apology, pick a theme, and copy your personal link. When they open it, they tap an envelope, read your message, and try to press No — but the button dodges, shrinks and eventually surrenders. Pressing accept shows your thank-you message with confetti.",
  },
  {
    q: "Is the sorry card really free?",
    a: "Yes, completely free with no sign-up and no watermark. Your message travels inside the link itself, so nothing is uploaded or stored on a server.",
  },
  {
    q: "Can I send the sorry link on WhatsApp?",
    a: "Yes — use the Send on WhatsApp button after writing your message, or copy the link and paste it into any chat, SMS or email.",
  },
  {
    q: "Can they actually say no?",
    a: "That's the joke — the No button runs away, gets smaller, changes its text, and after a few tries it surrenders and turns into an accept button. There is no way to say no.",
  },
  {
    q: "Is my apology private?",
    a: "Your message is encoded inside the link, not stored anywhere. Anyone who has the link can read it, so only send it to the person it's meant for.",
  },
];

export default function SorryPage() {
  const siteUrl = getSiteUrl();
  const demoHref = `/sorry/view/?d=${encodeSorryPayload(SORRY_DEMO_PAYLOAD)}`;

  return (
    <article className="content-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Animated Sorry Card Link Maker",
          url: `${siteUrl}/sorry/`,
          applicationCategory: "EntertainmentApplication",
          operatingSystem: "Any",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          isPartOf: { "@type": "WebSite", name: SITE_NAME, url: siteUrl },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
            { "@type": "ListItem", position: 2, name: "Sorry Card", item: `${siteUrl}/sorry/` },
          ],
        }}
      />

      <div className="content-section category-intro">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Sorry Card" }]} />
        <p className="eyebrow">Animated sorry page · Free · No sign-up</p>
        <h1>Send a sorry card they literally can&apos;t say no to</h1>
        <p className="category-short-lead">
          Write your apology, pick a theme, and share the link. They open the envelope, read your
          message — and then the No button starts running away. It dodges, shrinks, pleads, and
          finally surrenders. Forgiveness: guaranteed* (*results may vary, button does not).
        </p>
      </div>

      <div className="content-section">
        <CreatorForm />
      </div>

      <section className="content-section soft-section">
        <h2>How it works</h2>
        <ol className="ic-steps">
          <li>
            <strong>Write it.</strong> Their name, your name, your apology — or start from a preset
            and make it yours.
          </li>
          <li>
            <strong>Share the link.</strong> Copy it or send straight to WhatsApp. No app, no
            account, nothing uploaded.
          </li>
          <li>
            <strong>They try to say no.</strong> The button dodges their finger, shrinks, changes
            its mind, and surrenders. Accepting shows your thank-you message with confetti.
          </li>
        </ol>
        <p>
          Want to see it from their side first?{" "}
          <Link href={demoHref}>Try the demo sorry card</Link> — go ahead, try pressing No.
        </p>
      </section>

      <section className="content-section">
        <h2>When a plain &ldquo;sorry&rdquo; text isn&apos;t enough</h2>
        <p>
          A text message is easy to ignore. An animated sorry page makes them smile before they
          even decide — and smiling is halfway to forgiving. It works for partners, friends,
          siblings, and that one colleague you owe an apology (and probably a chai).
        </p>
        <p>
          Prefer a classic card instead? Browse our{" "}
          <Link href="/thinking-of-you-cards/">thinking-of-you cards</Link>,{" "}
          <Link href="/thank-you-cards/">thank you cards</Link>,{" "}
          <Link href="/invitations/">event invitations</Link>, or all{" "}
          <Link href="/#occasions">34+ card occasions</Link> — every template is free to
          personalise and download.
        </p>
      </section>

      <section className="content-section faq-section">
        <h2>Frequently asked questions</h2>
        {FAQS.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </section>
    </article>
  );
}
