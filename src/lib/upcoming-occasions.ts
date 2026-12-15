import { getUpcomingEvents } from "./events";
import type { CardCategory, CardTemplate } from "./types";

type CategoryTemplates = {
  category: CardCategory;
  templates: CardTemplate[];
};

/**
 * "Popular right now" picks: 5 templates for the nearest upcoming event
 * plus 1 for the one after. Date logic lives in events.ts (one calendar
 * shared with event theming); this now also sees Eid, Ramadan, Diwali and
 * Pakistan national days.
 */
export function getPopularTemplates(
  categories: CategoryTemplates[],
  now: Date = new Date(),
): CardTemplate[] {
  const events = getUpcomingEvents(now);
  const categoryTemplates = new Map(
    categories.map(({ category, templates }) => [category.slug, templates]),
  );
  const [nearestEvent, nextEvent] = events;
  const nearestTemplates = nearestEvent?.def.categorySlug
    ? (categoryTemplates.get(nearestEvent.def.categorySlug) ?? [])
        .filter((template) => !template.isPremium)
        .slice(0, 5)
    : [];
  const nextTemplate = nextEvent?.def.categorySlug
    ? categoryTemplates
        .get(nextEvent.def.categorySlug)
        ?.find((template) => !template.isPremium)
    : undefined;

  return nextTemplate ? [...nearestTemplates, nextTemplate] : nearestTemplates;
}
