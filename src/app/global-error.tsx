"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, -apple-system, sans-serif",
          background: "#faf8f3",
          color: "#172522",
          display: "grid",
          minHeight: "100vh",
          placeItems: "center",
          padding: "24px",
        }}
      >
        <main style={{ maxWidth: 480, textAlign: "center" }}>
          <p style={{ color: "#0f6b62", fontWeight: 700, fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase" }}>
            QuickCard
          </p>
          <h1 style={{ fontSize: 28, margin: "8px 0 12px" }}>Something went wrong</h1>
          <p style={{ color: "#5c6b66", lineHeight: 1.6, marginBottom: 24 }}>
            Please refresh the page to continue making your greeting card.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              background: "#0f6b62",
              color: "#ffffff",
              border: 0,
              borderRadius: 10,
              padding: "12px 22px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Reload QuickCard
          </button>
        </main>
      </body>
    </html>
  );
}
