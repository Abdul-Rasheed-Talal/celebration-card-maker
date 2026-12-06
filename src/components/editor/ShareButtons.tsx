"use client";

export default function ShareButtons({
  title,
  category,
  id,
  origin,
}: {
  title: string;
  category: string;
  id: string;
  origin: string;
}) {
  const url = `${origin}/${category}/${id}`;
  const text = `I made a card with QuickCard: ${title}`;
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(text);

  return (
    <section className="share-actions" aria-label="Share this card">
      <h2>Share this card</h2>
      <div>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp
        </a>
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Facebook
        </a>
        <a
          href={`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          X
        </a>
      </div>
    </section>
  );
}
