export const metadata = {
  title: "Contact QuickCard",
  description: "Contact QuickCard with questions or feedback.",
};

export default function ContactPage() {
  return (
    <article className="content-section content-page legal-page">
      <p className="eyebrow">Contact</p>
      <h1>Get in touch</h1>
      <p>
        For questions, feedback, or accessibility concerns, contact us at
        {" "}[YOUR EMAIL HERE].
      </p>
      <p>Please replace the clearly marked email placeholder before launch.</p>
    </article>
  );
}
