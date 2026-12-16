import type { CardTemplate, CardTextKey } from "./types";

export type SamplePreview = {
  photoSrc: string;
  values: Partial<Record<CardTextKey, string>>;
};

const OCCASION_SAMPLES: Record<string, SamplePreview> = {
  "birthday-cards": {
    photoSrc: "/samples/birthday.webp",
    values: { name: "Maya" },
  },
  "wedding-cards": {
    photoSrc: "/samples/wedding.webp",
    values: { name: "Hannah & David" },
  },
  "anniversary-cards": {
    photoSrc: "/samples/wedding.webp",
    values: { name: "Claire & Sam" },
  },
  "valentines-day-cards": {
    photoSrc: "/samples/wedding.webp",
    values: { name: "My Love" },
  },
  "eid-cards": {
    photoSrc: "/samples/festive.webp",
    values: { name: "Amir & Sara" },
  },
  "diwali-cards": {
    photoSrc: "/samples/festive.webp",
    values: { name: "The Patel Family" },
  },
  "new-year-cards": {
    photoSrc: "/samples/festive.webp",
    values: { name: "Friends & Family" },
  },
  "christmas-cards": {
    photoSrc: "/samples/family.webp",
    values: { name: "The Bennett Family" },
  },
  "new-baby-cards": {
    photoSrc: "/samples/family.webp",
    values: { name: "Baby Noah" },
  },
  "mothers-day-cards": {
    photoSrc: "/samples/family.webp",
    values: { name: "Dear Mum" },
  },
  "fathers-day-cards": {
    photoSrc: "/samples/family.webp",
    values: { name: "Dear Dad" },
  },
  "thanksgiving-cards": {
    photoSrc: "/samples/family.webp",
    values: { name: "Everyone at Home" },
  },
  "graduation-cards": {
    photoSrc: "/samples/birthday.webp",
    values: { name: "Zara" },
  },
  "congratulations-cards": {
    photoSrc: "/samples/birthday.webp",
    values: { name: "Daniel" },
  },
  "thank-you-cards": {
    photoSrc: "/samples/birthday.webp",
    values: { name: "Olivia" },
  },
  "easter-cards": {
    photoSrc: "/samples/family.webp",
    values: { name: "Emma & Leo" },
  },
  "halloween-cards": {
    photoSrc: "/samples/festive.webp",
    values: { name: "Alex" },
  },
  "freedom-day-cards": {
    photoSrc: "/samples/festive.webp",
    values: { name: "Friends & Community" },
  },
  "get-well-cards": {
    photoSrc: "/samples/birthday.webp",
    values: { name: "Nadia" },
  },
  "thinking-of-you-cards": {
    photoSrc: "/samples/birthday.webp",
    values: { name: "Sophie" },
  },
  "sympathy-cards": {
    photoSrc: "/samples/wedding.webp",
    values: { name: "With Love" },
  },
  "baby-shower-cards": {
    photoSrc: "/samples/family.webp",
    values: { name: "Emily & Mark" },
  },
  "engagement-cards": {
    photoSrc: "/samples/wedding.webp",
    values: { name: "Priya & Liam" },
  },
  "ramadan-cards": {
    photoSrc: "/samples/festive.webp",
    values: { name: "The Ahmed Family" },
  },
  "retirement-cards": {
    photoSrc: "/samples/birthday.webp",
    values: { name: "Robert" },
  },
  "wedding-invitations": {
    photoSrc: "/samples/wedding.webp",
    values: {},
  },
  "dholki-invitations": {
    photoSrc: "/samples/festive.webp",
    values: {},
  },
  "mehndi-invitations": {
    photoSrc: "/samples/festive.webp",
    values: {},
  },
  "birthday-invitations": {
    photoSrc: "/samples/birthday.webp",
    values: {},
  },
  "engagement-invitations": {
    photoSrc: "/samples/wedding.webp",
    values: {},
  },
  "baby-shower-invitations": {
    photoSrc: "/samples/family.webp",
    values: {},
  },
  "eid-iftar-invitations": {
    photoSrc: "/samples/festive.webp",
    values: {},
  },
  "party-invitations": {
    photoSrc: "/samples/birthday.webp",
    values: {},
  },
  "ad-banner-maker": {
    photoSrc: "/samples/product-ad.webp",
    values: {},
  },
};

export function getSamplePreview(template: CardTemplate): SamplePreview {
  const sample = OCCASION_SAMPLES[template.category] ?? {
    photoSrc: "/samples/birthday.webp",
    values: { name: "Alex" },
  };
  return {
    photoSrc: template.photoWindow ? sample.photoSrc : "",
    values: sample.values,
  };
}
