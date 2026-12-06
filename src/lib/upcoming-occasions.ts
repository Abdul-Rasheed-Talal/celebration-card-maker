import type { CardCategory, CardTemplate } from "./types";

type CategoryTemplates = {
  category: CardCategory;
  templates: CardTemplate[];
};

type OccasionDate = {
  slug: string;
  date: Date;
};

const DAY_IN_MS = 24 * 60 * 60 * 1000;

function utcDate(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month, day));
}

function getNthWeekday(year: number, month: number, weekday: number, occurrence: number): Date {
  const firstDay = utcDate(year, month, 1);
  const offset = (weekday - firstDay.getUTCDay() + 7) % 7;
  return utcDate(year, month, 1 + offset + (occurrence - 1) * 7);
}

function getEasterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const day = ((h + l - 7 * m + 114) % 31) + 1;

  return utcDate(year, month, day);
}

function getNextEventDate(dates: Date[], today: Date): Date | undefined {
  return dates
    .filter((date) => date.getTime() >= today.getTime())
    .sort((left, right) => left.getTime() - right.getTime())[0];
}

function getUpcomingEventDates(today: Date): OccasionDate[] {
  const currentYear = today.getUTCFullYear();
  const years = [currentYear, currentYear + 1, currentYear + 2];
  const yearlyDates = (month: number, day: number) =>
    years.map((year) => utcDate(year, month, day));
  const easters = years.map(getEasterSunday);
  const motheringSundays = easters.map((easter) => new Date(easter.getTime() - 21 * DAY_IN_MS));
  const usMothersDays = years.map((year) => getNthWeekday(year, 4, 0, 2));
  const fathersDays = years.map((year) => getNthWeekday(year, 5, 0, 3));
  const thanksgivings = years.map((year) => getNthWeekday(year, 10, 4, 4));

  const events = [
    { slug: "new-year-cards", dates: yearlyDates(0, 1) },
    { slug: "valentines-day-cards", dates: yearlyDates(1, 14) },
    { slug: "easter-cards", dates: easters },
    { slug: "mothers-day-cards", dates: [...motheringSundays, ...usMothersDays] },
    { slug: "fathers-day-cards", dates: fathersDays },
    { slug: "halloween-cards", dates: yearlyDates(9, 31) },
    { slug: "thanksgiving-cards", dates: thanksgivings },
    { slug: "christmas-cards", dates: yearlyDates(11, 25) },
  ];

  return events
    .map(({ slug, dates }) => ({ slug, date: getNextEventDate(dates, today) }))
    .filter((event): event is OccasionDate => event.date !== undefined)
    .sort((left, right) => left.date.getTime() - right.date.getTime());
}

export function getPopularTemplates(
  categories: CategoryTemplates[],
  now: Date = new Date(),
): CardTemplate[] {
  const today = utcDate(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const events = getUpcomingEventDates(today);
  const categoryTemplates = new Map(
    categories.map(({ category, templates }) => [category.slug, templates]),
  );
  const [nearestEvent, nextEvent] = events;
  const nearestTemplates = nearestEvent
    ? (categoryTemplates.get(nearestEvent.slug) ?? []).filter((template) => !template.isPremium).slice(0, 5)
    : [];
  const nextTemplate = nextEvent
    ? categoryTemplates.get(nextEvent.slug)?.find((template) => !template.isPremium)
    : undefined;

  return nextTemplate ? [...nearestTemplates, nextTemplate] : nearestTemplates;
}
