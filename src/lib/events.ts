/**
 * Event calendar + auto-theming logic (design: DESIGN-event-sorry.md §1).
 *
 * One calendar, two consumers: home-page event theming and the
 * "popular right now" picks in upcoming-occasions.ts.
 *
 * All date math is done in whole local days (visitor timezone — correct for
 * greetings). Occurrence dates are converted to day numbers so phase
 * boundaries never depend on time-of-day or DST.
 */

export type EventPhase = "lead" | "peak" | "tail";

export type DateRule =
  | { kind: "fixed"; month: number; day: number } // month 1-12
  | { kind: "nth-weekday"; month: number; weekday: number; n: number } // weekday 0=Sun
  | { kind: "easter-offset"; days: number }
  | { kind: "table"; dates: string[] }; // ISO yyyy-mm-dd, lunar/variable

export type EventMotif =
  | "snow"
  | "fireworks"
  | "crescent"
  | "diya"
  | "hearts"
  | "green-white"
  | "petals"
  | "none";

export type EventTheme = {
  /** Accent colours, applied as CSS variable overrides (see globals.css). */
  accent: string;
  accentDark: string;
  tint: string;
  motif: EventMotif;
  eyebrow: string;
  headlineLead: string;
  headlinePeak: string;
  headlineTail: string;
  subcopy: string;
  ctaLabel: string;
};

export type EventDef = {
  id: string;
  name: string;
  categorySlug?: string;
  dates: DateRule | DateRule[];
  leadDays: number;
  /** Days from the event date the peak treatment runs, including the day. */
  peakDays: number;
  tailDays: number;
  /** Tie-break when windows overlap. Higher wins. */
  priority: number;
  /** Pakistan national days get the secondary-strip treatment. */
  nationalDay?: boolean;
  theme: EventTheme;
  gift: {
    message: string;
    videoTemplateId?: string;
  };
};

export type ActiveEvent = {
  def: EventDef;
  phase: EventPhase;
  /** Local calendar date of the occurrence, yyyy-mm-dd. */
  dateISO: string;
  /** Whole days until the event (0 on the day, negative in tail). */
  daysUntil: number;
};

export type EventState = {
  primary: ActiveEvent | null;
  secondary: ActiveEvent | null;
  /**
   * True when the ?event=&phase= override is simulating another date.
   * The UI must label this visibly ("Preview") so simulated peak copy
   * like "Today is Christmas" never reads as the real date.
   */
  preview?: boolean;
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** Day number for a local calendar date (timezone/DST independent). */
export function dayNumber(year: number, month1: number, day: number): number {
  return Math.round(Date.UTC(year, month1 - 1, day) / DAY_MS);
}

export function localDayNumber(now: Date): number {
  return dayNumber(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

function isoFromDayNumber(n: number): string {
  return new Date(n * DAY_MS).toISOString().slice(0, 10);
}

function easterSundayDayNumber(year: number): number {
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
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 1-12
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return dayNumber(year, month, day);
}

function nthWeekdayDayNumber(year: number, month1: number, weekday: number, n: number): number {
  const first = dayNumber(year, month1, 1);
  const firstWeekday = new Date(first * DAY_MS).getUTCDay();
  const offset = (weekday - firstWeekday + 7) % 7;
  return first + offset + (n - 1) * 7;
}

/** All occurrence day numbers for an event in the given years, sorted. */
export function occurrenceDayNumbers(def: EventDef, years: number[]): number[] {
  const rules = Array.isArray(def.dates) ? def.dates : [def.dates];
  const out: number[] = [];
  for (const rule of rules) {
    if (rule.kind === "table") {
      for (const iso of rule.dates) {
        const [y, m, d] = iso.split("-").map(Number);
        out.push(dayNumber(y, m, d));
      }
    } else {
      for (const year of years) {
        if (rule.kind === "fixed") out.push(dayNumber(year, rule.month, rule.day));
        else if (rule.kind === "nth-weekday")
          out.push(nthWeekdayDayNumber(year, rule.month, rule.weekday, rule.n));
        else out.push(easterSundayDayNumber(year) + rule.days);
      }
    }
  }
  return [...new Set(out)].sort((a, b) => a - b);
}

function genericTheme(
  name: string,
  accent: string,
  accentDark: string,
  tint: string,
  motif: EventMotif,
  greeting: string,
): EventTheme {
  return {
    accent,
    accentDark,
    tint,
    motif,
    eyebrow: `${name} is coming`,
    headlineLead: `${name} cards, free to personalise`,
    headlinePeak: greeting,
    headlineTail: `Belated ${name} wishes, still heartfelt`,
    subcopy: `Pick a design, add your photo and words, and download in HD — free, no watermark, no sign-up.`,
    ctaLabel: `Make a ${name} card free`,
  };
}

const MAJOR = { leadDays: 14, peakDays: 1, tailDays: 2 };
const MEDIUM = { leadDays: 10, peakDays: 1, tailDays: 1 };
const NATIONAL = { leadDays: 7, peakDays: 1, tailDays: 1 };

export const EVENTS: EventDef[] = [
  {
    id: "eid-ul-fitr",
    name: "Eid ul-Fitr",
    categorySlug: "eid-cards",
    dates: { kind: "table", dates: ["2026-03-20", "2027-03-10", "2028-02-27"] },
    ...MAJOR,
    priority: 100,
    theme: genericTheme("Eid", "#0b6e4f", "#084f39", "#e6f4ec", "crescent", "Eid Mubarak — send a card that feels like a hug"),
    gift: { message: "Eid Mubarak! May your home be filled with peace, laughter and sweet moments.", videoTemplateId: "eid-lantern-starlight" },
  },
  {
    id: "eid-ul-adha",
    name: "Eid ul-Adha",
    categorySlug: "eid-cards",
    dates: { kind: "table", dates: ["2026-05-27", "2027-05-17", "2028-05-05"] },
    ...MAJOR,
    priority: 100,
    theme: genericTheme("Eid", "#0b6e4f", "#084f39", "#e6f4ec", "crescent", "Eid Mubarak — send a card that feels like a hug"),
    gift: { message: "Eid Mubarak! Wishing you and your family blessings, health and happiness.", videoTemplateId: "eid-lantern-starlight" },
  },
  {
    id: "christmas",
    name: "Christmas",
    categorySlug: "christmas-cards",
    dates: { kind: "fixed", month: 12, day: 25 },
    ...MAJOR,
    priority: 90,
    theme: {
      accent: "#a61c1c",
      accentDark: "#7f1414",
      tint: "#fbeeee",
      motif: "snow",
      eyebrow: "Christmas cards · Free · No watermark",
      headlineLead: "Christmas is coming — make their card early",
      headlinePeak: "Merry Christmas — send a card in 30 seconds",
      headlineTail: "Belated Merry Christmas, still heartfelt",
      subcopy:
        "Pick from 20 festive designs, add your photo and words, and download in HD or share a link — free, no sign-up.",
      ctaLabel: "Make a Christmas card free",
    },
    gift: {
      message: "Merry Christmas! Wishing you warmth, laughter and a home full of people you love.",
      videoTemplateId: "christmas-snowfall",
    },
  },
  {
    id: "new-year",
    name: "New Year",
    categorySlug: "new-year-cards",
    dates: { kind: "fixed", month: 1, day: 1 },
    ...MAJOR,
    priority: 85,
    theme: {
      accent: "#25357f",
      accentDark: "#18245c",
      tint: "#eceef9",
      motif: "fireworks",
      eyebrow: "New Year cards · Free · No watermark",
      headlineLead: "New Year is almost here — line up your wishes",
      headlinePeak: "Happy New Year — send your first wish of the year",
      headlineTail: "Happy New Year — belated wishes still count",
      subcopy:
        "Start the year with a personal card: pick a design, add your photo and words, download in HD — free, no sign-up.",
      ctaLabel: "Make a New Year card free",
    },
    gift: {
      message: "Happy New Year! May the year ahead bring you health, success and reasons to celebrate.",
      videoTemplateId: "new-year-midnight-fireworks",
    },
  },
  {
    id: "diwali",
    name: "Diwali",
    categorySlug: "diwali-cards",
    dates: { kind: "table", dates: ["2026-11-08", "2027-10-28", "2028-10-17"] },
    ...MAJOR,
    priority: 80,
    theme: genericTheme("Diwali", "#b35c00", "#8a4600", "#fdf1e2", "diya", "Happy Diwali — light up someone's day"),
    gift: { message: "Happy Diwali! May your life be filled with light, prosperity and joy.", videoTemplateId: "diwali-diya-lanterns" },
  },
  {
    id: "valentines-day",
    name: "Valentine's Day",
    categorySlug: "valentines-day-cards",
    dates: { kind: "fixed", month: 2, day: 14 },
    ...MAJOR,
    priority: 75,
    theme: genericTheme("Valentine's Day", "#b0234a", "#871a38", "#fbeaf0", "hearts", "Happy Valentine's Day — say it with a card"),
    gift: { message: "Happy Valentine's Day! Every day with you is my favourite day.", videoTemplateId: "valentines-crimson-hearts" },
  },
  {
    id: "ramadan",
    name: "Ramadan",
    categorySlug: "ramadan-cards",
    dates: { kind: "table", dates: ["2026-02-18", "2027-02-08", "2028-01-28"] },
    // Lead 7, peak on day one, then a sustained low-key theme for the month
    // (tail) until Eid takes over.
    leadDays: 7,
    peakDays: 1,
    tailDays: 29,
    priority: 70,
    theme: {
      ...genericTheme("Ramadan", "#14532d", "#0d3b20", "#e9f3ec", "crescent", "Ramadan Mubarak — share the blessings"),
      headlineTail: "Ramadan Mubarak — share the blessings",
    },
    gift: { message: "Ramadan Mubarak! May this month bring you peace, patience and countless blessings.", videoTemplateId: "ramadan-crescent-glow" },
  },
  {
    id: "quaid-e-azam-day",
    name: "Quaid-e-Azam Day",
    // No dedicated category yet (D2): strip links to freedom-day cards.
    categorySlug: "freedom-day-cards",
    dates: { kind: "fixed", month: 12, day: 25 },
    ...NATIONAL,
    priority: 60,
    nationalDay: true,
    theme: genericTheme("Quaid-e-Azam Day", "#0b6e2f", "#085222", "#e8f4ea", "green-white", "Quaid-e-Azam Day — honour the Father of the Nation"),
    gift: { message: "On Quaid-e-Azam Day, we honour the vision and leadership of Muhammad Ali Jinnah." },
  },
  {
    id: "pakistan-day",
    name: "Pakistan Day",
    categorySlug: "freedom-day-cards",
    dates: { kind: "fixed", month: 3, day: 23 },
    ...NATIONAL,
    priority: 60,
    nationalDay: true,
    theme: genericTheme("Pakistan Day", "#0b6e2f", "#085222", "#e8f4ea", "green-white", "Pakistan Day — 23rd March"),
    gift: { message: "Happy Pakistan Day! Celebrating the spirit of 23rd March." },
  },
  {
    id: "independence-day-pk",
    name: "Independence Day",
    categorySlug: "freedom-day-cards",
    dates: { kind: "fixed", month: 8, day: 14 },
    ...NATIONAL,
    priority: 60,
    nationalDay: true,
    theme: genericTheme("Independence Day", "#0b6e2f", "#085222", "#e8f4ea", "green-white", "Happy Independence Day — 14th August"),
    gift: { message: "Happy Independence Day! Pakistan Zindabad.", videoTemplateId: "freedom-day-celebration" },
  },
  {
    id: "defence-day",
    name: "Defence Day",
    categorySlug: "freedom-day-cards",
    dates: { kind: "fixed", month: 9, day: 6 },
    ...NATIONAL,
    priority: 60,
    nationalDay: true,
    theme: genericTheme("Defence Day", "#0b6e2f", "#085222", "#e8f4ea", "green-white", "Defence Day — 6th September"),
    gift: { message: "On Defence Day, we salute the courage and sacrifice of our armed forces." },
  },
  {
    id: "iqbal-day",
    name: "Iqbal Day",
    categorySlug: "freedom-day-cards",
    dates: { kind: "fixed", month: 11, day: 9 },
    ...NATIONAL,
    priority: 60,
    nationalDay: true,
    theme: genericTheme("Iqbal Day", "#0b6e2f", "#085222", "#e8f4ea", "green-white", "Iqbal Day — 9th November"),
    gift: { message: "On Iqbal Day, we remember the poet-philosopher who dreamed of Pakistan." },
  },
  {
    id: "mothers-day",
    name: "Mother's Day",
    categorySlug: "mothers-day-cards",
    // Mothering Sunday (Easter − 21d) and US Mother's Day (2nd Sun of May),
    // matching the pre-existing popular-picks behaviour.
    dates: [
      { kind: "easter-offset", days: -21 },
      { kind: "nth-weekday", month: 5, weekday: 0, n: 2 },
    ],
    ...MEDIUM,
    priority: 50,
    theme: genericTheme("Mother's Day", "#a34d7c", "#7f3a5f", "#f9edf3", "petals", "Happy Mother's Day — make her feel it"),
    gift: { message: "Happy Mother's Day! Thank you for everything you do, every single day.", videoTemplateId: "mothers-day-blossom-petals" },
  },
  {
    id: "fathers-day",
    name: "Father's Day",
    categorySlug: "fathers-day-cards",
    dates: { kind: "nth-weekday", month: 6, weekday: 0, n: 3 },
    ...MEDIUM,
    priority: 50,
    theme: genericTheme("Father's Day", "#33526e", "#243c52", "#ebf0f5", "none", "Happy Father's Day — make his day"),
    gift: { message: "Happy Father's Day! Thank you for always being there.", videoTemplateId: "fathers-day-classic-stars" },
  },
  {
    id: "easter",
    name: "Easter",
    categorySlug: "easter-cards",
    dates: { kind: "easter-offset", days: 0 },
    ...MEDIUM,
    priority: 50,
    theme: genericTheme("Easter", "#6d7c2e", "#525f22", "#f1f4e4", "petals", "Happy Easter — send spring wishes"),
    gift: { message: "Happy Easter! Wishing you a day full of hope and new beginnings.", videoTemplateId: "easter-spring-petals" },
  },
  {
    id: "halloween",
    name: "Halloween",
    categorySlug: "halloween-cards",
    dates: { kind: "fixed", month: 10, day: 31 },
    ...MEDIUM,
    priority: 50,
    theme: genericTheme("Halloween", "#9a4a00", "#743700", "#fbf0e4", "none", "Happy Halloween — send a spooky card"),
    gift: { message: "Happy Halloween! Hope your night is full of treats and just the right amount of tricks.", videoTemplateId: "halloween-midnight-lanterns" },
  },
  {
    id: "thanksgiving",
    name: "Thanksgiving",
    categorySlug: "thanksgiving-cards",
    dates: { kind: "nth-weekday", month: 11, weekday: 4, n: 4 },
    ...MEDIUM,
    priority: 50,
    theme: genericTheme("Thanksgiving", "#96502a", "#723c1f", "#f8efe7", "none", "Happy Thanksgiving — share your gratitude"),
    gift: { message: "Happy Thanksgiving! Grateful for you today and always.", videoTemplateId: "thanksgiving-autumn-glow" },
  },
];

export function getEventDef(id: string): EventDef | undefined {
  return EVENTS.find((e) => e.id === id);
}

const PHASE_RANK: Record<EventPhase, number> = { peak: 3, lead: 2, tail: 1 };

function activeForDay(def: EventDef, today: number, years: number[]): ActiveEvent | null {
  for (const occ of occurrenceDayNumbers(def, years)) {
    const diff = today - occ; // negative before, 0 on the day
    let phase: EventPhase | null = null;
    if (diff >= -def.leadDays && diff < 0) phase = "lead";
    else if (diff >= 0 && diff < def.peakDays) phase = "peak";
    else if (diff >= def.peakDays && diff < def.peakDays + def.tailDays) phase = "tail";
    if (phase) {
      return { def, phase, dateISO: isoFromDayNumber(occ), daysUntil: -diff };
    }
  }
  return null;
}

/**
 * Resolve primary + secondary event for a given local day number.
 * One primary theme (phase rank first, then priority); a secondary strip is
 * shown for a second peak event or a Pakistan national day in lead/peak
 * (the 25 Dec Christmas + Quaid-e-Azam case).
 */
export function getEventStateForDay(today: number): EventState {
  const year = new Date(today * DAY_MS).getUTCFullYear();
  const years = [year - 1, year, year + 1, year + 2];
  const actives = EVENTS.map((def) => activeForDay(def, today, years))
    .filter((a): a is ActiveEvent => a !== null)
    .sort(
      (a, b) =>
        PHASE_RANK[b.phase] - PHASE_RANK[a.phase] || b.def.priority - a.def.priority,
    );
  const primary = actives[0] ?? null;
  const secondary =
    actives
      .slice(1)
      .find((a) => a.phase === "peak" || (a.def.nationalDay && a.phase === "lead")) ?? null;
  return { primary, secondary };
}

export function getEventState(now: Date = new Date()): EventState {
  return getEventStateForDay(localDayNumber(now));
}

/**
 * ?event=<id>&phase=<lead|peak|tail> override for testing/screenshots.
 * Implemented by resolving the calendar as if today were inside the
 * requested phase of the event's next occurrence, so overlap behaviour
 * (e.g. the Quaid strip on Christmas peak) matches production exactly.
 */
export function getEventStateWithOverride(
  now: Date,
  eventId: string | null,
  phaseParam: string | null,
): EventState {
  if (!eventId) return getEventState(now);
  const def = getEventDef(eventId);
  if (!def) return getEventState(now);
  const phase: EventPhase =
    phaseParam === "lead" || phaseParam === "tail" ? phaseParam : "peak";
  const today = localDayNumber(now);
  const year = new Date(today * DAY_MS).getUTCFullYear();
  const occurrences = occurrenceDayNumbers(def, [year - 1, year, year + 1, year + 2]);
  const occ =
    occurrences.find((o) => o + def.peakDays + def.tailDays > today) ??
    occurrences[occurrences.length - 1];
  if (occ === undefined) return getEventState(now);
  const fakeToday =
    phase === "lead"
      ? occ - Math.min(6, def.leadDays)
      : phase === "tail"
        ? occ + def.peakDays
        : occ;
  return { ...getEventStateForDay(fakeToday), preview: true };
}

/** Next occurrence (today or later) per event with a category, soonest first. */
export function getUpcomingEvents(
  now: Date = new Date(),
): { def: EventDef; dateISO: string; daysUntil: number }[] {
  const today = localDayNumber(now);
  const year = new Date(today * DAY_MS).getUTCFullYear();
  const years = [year, year + 1, year + 2];
  return EVENTS.filter((def) => def.categorySlug)
    .map((def) => {
      const next = occurrenceDayNumbers(def, years).find((o) => o >= today);
      return next === undefined
        ? null
        : { def, dateISO: isoFromDayNumber(next), daysUntil: next - today };
    })
    .filter((e): e is NonNullable<typeof e> => e !== null)
    .sort((a, b) => a.daysUntil - b.daysUntil || b.def.priority - a.def.priority);
}

/**
 * Inline pre-paint script: sets data-event / data-event-phase on <html>
 * before first paint so accent colours apply without a flash. Occurrence
 * day numbers are baked in at build time (2025–2029); the React provider
 * recomputes authoritatively after mount and corrects if needed. The
 * script only sets attributes React does not manage — no hydration risk.
 * Note: the ?event= override is honoured here too so screenshots match.
 */
export function eventPrePaintScript(): string {
  const years = [2025, 2026, 2027, 2028, 2029];
  const data = EVENTS.map((def) => [
    def.id,
    def.priority,
    def.leadDays,
    def.peakDays,
    def.tailDays,
    occurrenceDayNumbers(def, years),
  ]);
  return `(function(){try{var D=${JSON.stringify(data)};var q=new URLSearchParams(location.search);var ov=q.get("event");var now=new Date();var today=Math.round(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/864e5);if(ov){for(var i=0;i<D.length;i++){if(D[i][0]===ov){var occ=D[i][5].filter(function(o){return o+D[i][3]+D[i][4]>today})[0];if(occ!==undefined){var ph=q.get("phase");today=ph==="lead"?occ-Math.min(6,D[i][2]):ph==="tail"?occ+D[i][3]:occ}break}}}var R={peak:3,lead:2,tail:1};var best=null;for(var j=0;j<D.length;j++){var e=D[j];for(var k=0;k<e[5].length;k++){var diff=today-e[5][k];var phase=diff>=-e[2]&&diff<0?"lead":diff>=0&&diff<e[3]?"peak":diff>=e[3]&&diff<e[3]+e[4]?"tail":null;if(phase){var cand={id:e[0],phase:phase,rank:R[phase],pri:e[1]};if(!best||cand.rank>best.rank||(cand.rank===best.rank&&cand.pri>best.pri))best=cand}}}if(best){var h=document.documentElement;h.setAttribute("data-event",best.id);h.setAttribute("data-event-phase",best.phase)}}catch(_){}})();`;
}
