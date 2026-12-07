export default function Loading() {
  return (
    <section className="content-section loading-state" aria-busy="true" aria-label="Loading">
      <div className="loading-bar" />
      <div className="loading-grid">
        <div className="loading-card" />
        <div className="loading-card" />
        <div className="loading-card" />
        <div className="loading-card" />
      </div>
    </section>
  );
}
