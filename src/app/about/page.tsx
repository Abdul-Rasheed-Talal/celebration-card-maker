export const metadata = {
  title: "About QuickCard",
  description: "Learn about QuickCard, a simple way to make a personal greeting card.",
};

export default function AboutPage() {
  return (
    <article className="content-section content-page legal-page">
      <p className="eyebrow">About</p>
      <h1>A simple way to make a card your own</h1>
      <p>
        QuickCard helps people create a personal greeting for celebrations and
        everyday moments. Choose an original design, add a name and message,
        then download an image to share. Free templates do not require an
        account, and the editor keeps your text and optional photo in your
        browser.
      </p>
      <p>
        The card collection is organised by occasion so you can find a design
        quickly and spend more time on the message. We aim to keep the editor
        clear, mobile-friendly, and easy to use.
      </p>
    </article>
  );
}
