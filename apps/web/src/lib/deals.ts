import { CAMPUS_TIME_ZONE, wallTimeOf } from '@maize-bites/shared';
import { z } from 'zod';

// Recurring food deals at Ann Arbor restaurants: weekly specials and happy hours that repeat on a
// schedule. The list is hand-curated in `deals-data.ts`; nothing here fetches or scrapes.

export const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export const DEAL_AREAS = [
  'Campus',
  'Downtown',
  'Kerrytown',
  'West Side',
  'North Side',
  'East Side',
  'South Side',
] as const;

const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'HH:MM, 24-hour');

/**
 * When a deal runs, in Ann Arbor time. No `start` means all day. `end: 'close'` means until the
 * place closes, which we treat as 2 AM. An end at or before the start runs past midnight and
 * belongs to the day it started on.
 */
export const dealWindowSchema = z
  .object({
    days: z.array(z.enum(WEEKDAYS)).min(1),
    start: clock.optional(),
    end: z.union([clock, z.literal('close')]).optional(),
  })
  .refine((w) => (w.start === undefined) === (w.end === undefined), {
    message: 'start and end go together (omit both for all day)',
  });
export type DealWindow = z.infer<typeof dealWindowSchema>;

/** Every food item on the page must cost less than this during the deal. */
export const MAX_DEAL_PRICE = 15;

const dollars = z.number().positive().multipleOf(0.01);

export const dealItemSchema = z
  .object({
    name: z.string().min(1),
    /** The deal price, or the low end when the source gives a range ("$5–13"). */
    price: dollars,
    /** The high end of a range. */
    priceMax: dollars.optional(),
    /** The usual price of the same item, only when a menu states it. */
    regularPrice: dollars.optional(),
    regularSource: z.object({ label: z.string().min(1), url: z.url() }).optional(),
  })
  .refine((i) => i.priceMax === undefined || i.priceMax > i.price, {
    message: 'priceMax must be above price',
  })
  .refine((i) => (i.regularPrice === undefined) === (i.regularSource === undefined), {
    message: 'a regular price needs the menu it came from',
  })
  .refine((i) => i.regularPrice === undefined || i.regularPrice > i.price, {
    message: 'the regular price must be above the deal price',
  });
export type DealItem = z.infer<typeof dealItemSchema>;

export const dealSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  place: z.string().min(1),
  area: z.enum(DEAL_AREAS),
  /** A short name: "Taco Tuesday", "Happy hour". */
  title: z.string().min(1),
  /** What you get, as the source states it. */
  details: z.string().min(1),
  /** The food on offer and what it costs during the deal. Every deal names at least one. */
  items: z.array(dealItemSchema).min(1),
  /** The icon on the placeholder cover when there is no photo. */
  icon: z.enum(['snacks', 'lunch', 'dinner', 'dessert', 'food']),
  /** A photo of the place we have permission to show. Without one, the card shows a tinted icon. */
  image: z
    .object({
      src: z.string().min(1),
      alt: z.string().min(1),
      credit: z.string().min(1),
      creditUrl: z.url().optional(),
    })
    .optional(),
  windows: z.array(dealWindowSchema).min(1),
  /** Fine print: dine-in only, bar area only, includes a drink. */
  conditions: z.string().optional(),
  source: z.object({
    /** `restaurant`: the restaurant's own site. `community`: a list anyone can edit. */
    kind: z.enum(['restaurant', 'community']),
    label: z.string().min(1),
    url: z.url(),
  }),
  /** The day we last read the source (YYYY-MM-DD). */
  checked: z.iso.date(),
});
export type Deal = z.infer<typeof dealSchema>;

/** Overnight windows run until 2 AM when the source says only "until close". */
const CLOSE_MINUTES = 2 * 60;
const DAY = 24 * 60;

const minutesOf = (hhmm: string) => {
  const [h = 0, m = 0] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

interface CampusClock {
  weekday: Weekday;
  minutes: number;
}

function campusClock(now: Date): CampusClock {
  const w = wallTimeOf(now, CAMPUS_TIME_ZONE);
  const weekday = WEEKDAYS[new Date(Date.UTC(w.year, w.month - 1, w.day)).getUTCDay()] ?? 'sun';
  return { weekday, minutes: w.hour * 60 + w.minute };
}

const previousDay = (day: Weekday): Weekday => WEEKDAYS[(WEEKDAYS.indexOf(day) + 6) % 7] ?? 'sat';

/** Start and end of a window in minutes from midnight of the day it starts; end may pass 1440. */
function span(window: DealWindow): { start: number; end: number } {
  if (window.start === undefined || window.end === undefined) return { start: 0, end: DAY };
  const start = minutesOf(window.start);
  let end = window.end === 'close' ? CLOSE_MINUTES : minutesOf(window.end);
  if (end <= start) end += DAY;
  return { start, end };
}

export type DealStatus =
  { state: 'now'; window: DealWindow } | { state: 'later'; window: DealWindow } | { state: 'off' };

/**
 * Whether a deal is running at `now` (Ann Arbor time), starts later today, or neither. A window
 * that runs past midnight still counts as running in the early hours of the next day.
 */
export function dealStatus(deal: Deal, now: Date): DealStatus {
  const { weekday, minutes } = campusClock(now);
  const yesterday = previousDay(weekday);
  let later: DealWindow | null = null;
  for (const window of deal.windows) {
    const { start, end } = span(window);
    if (window.days.includes(weekday) && minutes >= start && minutes < end) {
      return { state: 'now', window };
    }
    if (window.days.includes(yesterday) && end > DAY && minutes < end - DAY) {
      return { state: 'now', window };
    }
    if (window.days.includes(weekday) && minutes < start) {
      if (!later || start < span(later).start) later = window;
    }
  }
  return later ? { state: 'later', window: later } : { state: 'off' };
}

const DAY_LABELS: Record<Weekday, string> = {
  sun: 'Sun',
  mon: 'Mon',
  tue: 'Tue',
  wed: 'Wed',
  thu: 'Thu',
  fri: 'Fri',
  sat: 'Sat',
};

// Monday-first, the way people read a week of specials.
const WEEK_ORDER: Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

/** "Daily", "Mon–Thu", "Tue, Thu", "Mon–Wed, Fri". */
export function formatDays(days: readonly Weekday[]): string {
  const set = new Set(days);
  if (set.size === 7) return 'Daily';
  const runs: Weekday[][] = [];
  for (const day of WEEK_ORDER) {
    if (!set.has(day)) continue;
    const last = runs.at(-1);
    const prev = last?.at(-1);
    if (last && prev && WEEK_ORDER.indexOf(prev) === WEEK_ORDER.indexOf(day) - 1) last.push(day);
    else runs.push([day]);
  }
  return runs
    .map((run) => {
      const first = run[0] ?? 'mon';
      const end = run.at(-1) ?? first;
      if (run.length === 1) return DAY_LABELS[first];
      if (run.length === 2) return `${DAY_LABELS[first]}, ${DAY_LABELS[end]}`;
      return `${DAY_LABELS[first]}–${DAY_LABELS[end]}`;
    })
    .join(', ');
}

/** "4 PM", "3:30 PM", "12 AM". */
export function formatClock(hhmm: string): string {
  const total = minutesOf(hhmm);
  const h = Math.floor(total / 60);
  const m = total % 60;
  const suffix = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${h12} ${suffix}` : `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

/** "All day", "4–6 PM", "9 PM–close", "11 AM–2 PM". */
export function formatHours(window: DealWindow): string {
  if (window.start === undefined || window.end === undefined) return 'All day';
  const start = formatClock(window.start);
  if (window.end === 'close') return `${start}–close`;
  const end = formatClock(window.end);
  const [startTime, startSuffix] = start.split(' ');
  const [endTime, endSuffix] = end.split(' ');
  return startSuffix === endSuffix ? `${startTime}–${endTime} ${endSuffix}` : `${start}–${end}`;
}

/** "Mon–Thu 4–6 PM · Fri, Sat 3–6 PM". */
export function formatSchedule(deal: Deal): string {
  return deal.windows.map((w) => `${formatDays(w.days)} ${formatHours(w)}`).join(' · ');
}

/** "until 6 PM", "until close", "all day". */
export function untilLabel(window: DealWindow): string {
  if (window.end === undefined) return 'all day';
  return window.end === 'close' ? 'until close' : `until ${formatClock(window.end)}`;
}

export interface DealGroups {
  now: Deal[];
  later: Deal[];
  /** Every deal, by place, for looking over the whole list. */
  all: Deal[];
}

/** Splits the list for the page: running now (ending soonest first), later today, and all. */
export function groupDeals(deals: readonly Deal[], now: Date): DealGroups {
  const { minutes } = campusClock(now);
  const remaining = (deal: Deal) => {
    const status = dealStatus(deal, now);
    if (status.state !== 'now') return DAY * 2;
    const { end } = span(status.window);
    return end <= minutes ? end + DAY - minutes : end - minutes;
  };
  const startsAt = (deal: Deal) => {
    const status = dealStatus(deal, now);
    return status.state === 'later' ? span(status.window).start : DAY;
  };
  const byPlace = (a: Deal, b: Deal) =>
    a.place.localeCompare(b.place) || a.title.localeCompare(b.title);
  return {
    now: deals
      .filter((d) => dealStatus(d, now).state === 'now')
      .sort((a, b) => remaining(a) - remaining(b) || byPlace(a, b)),
    later: deals
      .filter((d) => dealStatus(d, now).state === 'later')
      .sort((a, b) => startsAt(a) - startsAt(b) || byPlace(a, b)),
    all: [...deals].sort(byPlace),
  };
}

/** "$7", "$6.50", "$5–13". */
export function formatPrice(item: Pick<DealItem, 'price' | 'priceMax'>): string {
  const money = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);
  return item.priceMax === undefined
    ? money(item.price)
    : `${money(item.price)}–${money(item.priceMax).slice(1)}`;
}

/** The lowest deal price, for the card's "from $3" line. */
export function lowestPrice(deal: Deal): number {
  return Math.min(...deal.items.map((i) => i.price));
}

/** Dollars and percent saved, when the menu's regular price is known. */
export function savings(item: DealItem): { dollars: number; percent: number } | null {
  if (item.regularPrice === undefined || item.priceMax !== undefined) return null;
  const dollars = Math.round((item.regularPrice - item.price) * 100) / 100;
  return { dollars, percent: Math.round((dollars / item.regularPrice) * 100) };
}

/** The menus the regular prices came from, each once. */
export function regularSources(deal: Deal): { label: string; url: string }[] {
  const byUrl = new Map<string, { label: string; url: string }>();
  for (const item of deal.items) {
    if (item.regularSource) byUrl.set(item.regularSource.url, item.regularSource);
  }
  return [...byUrl.values()];
}
