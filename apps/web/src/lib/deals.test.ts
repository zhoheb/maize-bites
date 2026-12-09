import { describe, expect, it } from 'vitest';
import {
  dealSchema,
  dealStatus,
  formatDays,
  formatHours,
  formatPrice,
  formatSchedule,
  groupDeals,
  lowestPrice,
  MAX_DEAL_PRICE,
  savings,
  untilLabel,
  type Deal,
} from './deals';
import { DEALS } from './deals-data';

// Ann Arbor is UTC-5 in December. 2026-12-08 is a Tuesday.
const at = (local: string) => new Date(`${local}-05:00`);

const deal = (over: Partial<Deal>): Deal => ({
  id: 'x',
  place: 'Place',
  area: 'Downtown',
  title: 'Happy hour',
  details: 'Half off apps.',
  items: [{ name: 'Taco', price: 3 }],
  icon: 'food',
  windows: [{ days: ['tue'], start: '16:00', end: '18:00' }],
  source: { kind: 'community', label: 'List', url: 'https://example.com/' },
  checked: '2026-12-08',
  ...over,
});

describe('DEALS', () => {
  it('are all valid', () => {
    for (const d of DEALS) expect(() => dealSchema.parse(d), d.id).not.toThrow();
  });

  it('price every food item under $15', () => {
    for (const d of DEALS) {
      for (const item of d.items) {
        expect(item.priceMax ?? item.price, `${d.id}: ${item.name}`).toBeLessThan(MAX_DEAL_PRICE);
      }
    }
  });

  it('have unique ids', () => {
    expect(new Set(DEALS.map((d) => d.id)).size).toBe(DEALS.length);
  });
});

describe('dealStatus', () => {
  const happyHour = deal({});

  it('is on inside the window, in Ann Arbor time', () => {
    expect(dealStatus(happyHour, at('2026-12-08T16:00:00')).state).toBe('now');
    expect(dealStatus(happyHour, at('2026-12-08T17:59:00')).state).toBe('now');
  });

  it('is later before the window and off after it', () => {
    expect(dealStatus(happyHour, at('2026-12-08T12:00:00')).state).toBe('later');
    expect(dealStatus(happyHour, at('2026-12-08T18:00:00')).state).toBe('off');
  });

  it('is off on other days', () => {
    expect(dealStatus(happyHour, at('2026-12-09T17:00:00')).state).toBe('off');
  });

  it('runs all day when the window has no hours', () => {
    const allDay = deal({ windows: [{ days: ['tue'] }] });
    expect(dealStatus(allDay, at('2026-12-08T00:00:00')).state).toBe('now');
    expect(dealStatus(allDay, at('2026-12-08T23:59:00')).state).toBe('now');
    expect(dealStatus(allDay, at('2026-12-09T00:01:00')).state).toBe('off');
  });

  it('carries a window past midnight into the next morning', () => {
    const late = deal({ windows: [{ days: ['tue'], start: '21:00', end: 'close' }] });
    expect(dealStatus(late, at('2026-12-08T23:30:00')).state).toBe('now');
    expect(dealStatus(late, at('2026-12-09T01:30:00')).state).toBe('now');
    expect(dealStatus(late, at('2026-12-09T02:00:00')).state).toBe('off');
    // Monday night's window doesn't exist, so early Tuesday is not on.
    expect(dealStatus(late, at('2026-12-08T01:00:00')).state).toBe('later');
  });

  it('picks the earliest window still to come today', () => {
    const twice = deal({
      windows: [
        { days: ['tue'], start: '21:00', end: 'close' },
        { days: ['tue'], start: '15:00', end: '17:00' },
      ],
    });
    const status = dealStatus(twice, at('2026-12-08T10:00:00'));
    expect(status.state === 'later' && status.window.start).toBe('15:00');
  });

  it('uses Ann Arbor time across the DST change', () => {
    // July: UTC-4. 2026-07-07 is a Tuesday; 20:30 UTC is 4:30 PM in Ann Arbor.
    expect(dealStatus(happyHour, new Date('2026-07-07T20:30:00Z')).state).toBe('now');
  });
});

describe('formatting', () => {
  it('formats day sets', () => {
    expect(formatDays(['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'])).toBe('Daily');
    expect(formatDays(['mon', 'tue', 'wed', 'thu'])).toBe('Mon–Thu');
    expect(formatDays(['fri', 'sat'])).toBe('Fri, Sat');
    expect(formatDays(['sun', 'mon', 'tue', 'wed', 'thu'])).toBe('Mon–Thu, Sun');
    expect(formatDays(['tue'])).toBe('Tue');
  });

  it('formats hours', () => {
    expect(formatHours({ days: ['mon'] })).toBe('All day');
    expect(formatHours({ days: ['mon'], start: '16:00', end: '18:00' })).toBe('4–6 PM');
    expect(formatHours({ days: ['mon'], start: '11:30', end: '14:00' })).toBe('11:30 AM–2 PM');
    expect(formatHours({ days: ['mon'], start: '21:00', end: 'close' })).toBe('9 PM–close');
    expect(formatHours({ days: ['mon'], start: '22:00', end: '02:00' })).toBe('10 PM–2 AM');
  });

  it('formats a schedule and an end', () => {
    const d = deal({
      windows: [
        { days: ['mon', 'tue', 'wed', 'thu'], start: '17:00', end: '18:00' },
        { days: ['fri', 'sat'], start: '16:00', end: '17:00' },
      ],
    });
    expect(formatSchedule(d)).toBe('Mon–Thu 5–6 PM · Fri, Sat 4–5 PM');
    expect(untilLabel({ days: ['mon'], start: '16:00', end: '18:00' })).toBe('until 6 PM');
    expect(untilLabel({ days: ['mon'] })).toBe('all day');
  });
});

describe('groupDeals', () => {
  it('splits now, later and all, soonest first', () => {
    const endsLate = deal({
      id: 'a',
      place: 'A',
      windows: [{ days: ['tue'], start: '15:00', end: '20:00' }],
    });
    const endsSoon = deal({
      id: 'b',
      place: 'B',
      windows: [{ days: ['tue'], start: '15:00', end: '17:00' }],
    });
    const tonight = deal({
      id: 'c',
      place: 'C',
      windows: [{ days: ['tue'], start: '21:00', end: 'close' }],
    });
    const other = deal({ id: 'd', place: 'D', windows: [{ days: ['fri'] }] });
    const groups = groupDeals([endsLate, tonight, other, endsSoon], at('2026-12-08T16:00:00'));
    expect(groups.now.map((d) => d.id)).toEqual(['b', 'a']);
    expect(groups.later.map((d) => d.id)).toEqual(['c']);
    expect(groups.all.map((d) => d.id)).toEqual(['a', 'b', 'c', 'd']);
  });
});

describe('prices', () => {
  it('formats a price or a range', () => {
    expect(formatPrice({ price: 7 })).toBe('$7');
    expect(formatPrice({ price: 6.5 })).toBe('$6.50');
    expect(formatPrice({ price: 5, priceMax: 13 })).toBe('$5–13');
  });

  it('finds the lowest price', () => {
    const d = deal({
      items: [
        { name: 'A', price: 8 },
        { name: 'B', price: 2, priceMax: 4 },
      ],
    });
    expect(lowestPrice(d)).toBe(2);
  });

  it('works out savings only when the regular price is known', () => {
    const menu = { label: 'Menu', url: 'https://example.com/menu' };
    expect(savings({ name: 'Fries', price: 6, regularPrice: 8.5, regularSource: menu })).toEqual({
      dollars: 2.5,
      percent: 29,
    });
    expect(savings({ name: 'Taco', price: 3 })).toBeNull();
  });

  it('rejects a regular price without its menu, or below the deal', () => {
    const base = deal({});
    const menu = { label: 'Menu', url: 'https://example.com/menu' };
    expect(() =>
      dealSchema.parse({ ...base, items: [{ name: 'A', price: 3, regularPrice: 4 }] }),
    ).toThrow();
    expect(() =>
      dealSchema.parse({
        ...base,
        items: [{ name: 'A', price: 3, regularPrice: 2, regularSource: menu }],
      }),
    ).toThrow();
  });
});
