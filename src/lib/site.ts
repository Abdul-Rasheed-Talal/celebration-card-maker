export const SITE_NAME = "QuickCard";
export const SITE_TAGLINE = "Free Personalised Greeting Cards for Every Occasion";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return "https://quickcards.bytellia.com";
  return raw.replace(/\/+$/, "");
}

export function getContactEmail(): string {
  return process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "hello@bytellia.com";
}

export function getAdsenseClient(): string {
  return process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() || "";
}

export type OccasionGroupKey =
  | "all"
  | "invitations"
  | "business"
  | "celebrations"
  | "holidays"
  | "milestones"
  | "care";

export const INVITATION_SLUGS = [
  "wedding-invitations",
  "dholki-invitations",
  "mehndi-invitations",
  "birthday-invitations",
  "engagement-invitations",
  "baby-shower-invitations",
  "eid-iftar-invitations",
  "party-invitations",
];

export const OCCASION_GROUPS: {
  key: OccasionGroupKey;
  label: string;
  slugs: string[];
}[] = [
  { key: "all", label: "All Occasions", slugs: [] },
  {
    key: "invitations",
    label: "Invitations",
    slugs: INVITATION_SLUGS,
  },
  {
    key: "business",
    label: "Ads & Business",
    slugs: ["ad-banner-maker"],
  },
  {
    key: "celebrations",
    label: "Celebrations",
    slugs: [
      "birthday-cards",
      "anniversary-cards",
      "wedding-cards",
      "engagement-cards",
      "valentines-day-cards",
      "mothers-day-cards",
      "fathers-day-cards",
    ],
  },
  {
    key: "holidays",
    label: "Holidays & Festivals",
    slugs: [
      "eid-cards",
      "ramadan-cards",
      "christmas-cards",
      "diwali-cards",
      "new-year-cards",
      "thanksgiving-cards",
      "easter-cards",
      "halloween-cards",
      "freedom-day-cards",
    ],
  },
  {
    key: "milestones",
    label: "Milestones",
    slugs: [
      "graduation-cards",
      "congratulations-cards",
      "new-baby-cards",
      "baby-shower-cards",
      "retirement-cards",
    ],
  },
  {
    key: "care",
    label: "Everyday Care",
    slugs: ["thank-you-cards", "thinking-of-you-cards", "get-well-cards", "sympathy-cards"],
  },
];

export const FEATURED_OCCASION_SLUGS = [
  "birthday-cards",
  "anniversary-cards",
  "wedding-cards",
  "eid-cards",
  "christmas-cards",
  "ad-banner-maker",
  "diwali-cards",
  "thank-you-cards",
  "graduation-cards",
];
