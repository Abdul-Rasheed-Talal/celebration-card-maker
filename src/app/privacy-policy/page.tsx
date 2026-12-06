export const metadata = {
  title: "Privacy Policy",
  description: "Read how QuickCard handles information while you make a card.",
};

export default function PrivacyPolicyPage() {
  return (
    <article className="content-section content-page legal-page">
      <p className="eyebrow">Privacy</p>
      <h1>Privacy Policy</h1>
      <p>Last updated: December 2026</p>
      <h2>Information in the card editor</h2>
      <p>
        Text you enter and photos you select for a card are processed in your
        browser. QuickCard does not upload those editor inputs to a server.
        Downloaded images are created on your device.
      </p>
      <h2>Site usage and analytics</h2>
      <p>
        Analytics are not configured by default. If an analytics service or
        advertising is enabled in a future deployment, this policy must be
        updated to identify the provider, data collected, and available
        controls before that service is activated.
      </p>
      <h2>Contact</h2>
      <p>Questions about this policy can be sent to [YOUR EMAIL HERE].</p>
    </article>
  );
}
