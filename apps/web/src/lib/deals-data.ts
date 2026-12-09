import type { Deal } from './deals';

// Hand-curated recurring food deals in Ann Arbor. Rules for the list (deals.test.ts checks the
// first two):
// - Every deal names at least one food item, and every food item costs less than
//   MAX_DEAL_PRICE ($15) during the deal. Percent-off deals with no stated price are left out,
//   because we can't show what you'd pay.
// - Only places an average student can walk or take a short bus ride to: Campus and Downtown.
// - No drink-only specials, and no deals that require buying a drink.
// - A regular price appears only when a menu states it for the same item, with that menu linked.
// - Photos come from the restaurant's own website, credited and linked in the details drawer.
//   If one fails to load, the card falls back to its tinted icon.
// - `restaurant` sources are the restaurant's own site. `community` sources come from LocalWiki's
//   Happy Hour Deals page, which anyone can edit; the page shows those as Unverified.

const LOCALWIKI = {
  kind: 'community',
  label: 'LocalWiki: Happy Hour Deals',
  url: 'https://localwiki.org/ann-arbor/Happy_Hour_Deals',
} as const;

const CHECKED = '2026-12-08';

const MON_THU = ['mon', 'tue', 'wed', 'thu'] as const;
const WEEKDAYS_ONLY = ['mon', 'tue', 'wed', 'thu', 'fri'] as const;
const EVERY_DAY = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

const FRITA_MENU = {
  label: 'Frita Batidos online menu',
  url: 'https://www.toasttab.com/local/order/fritabatidos',
};
const BROWN_JUG_MENU = { label: 'Brown Jug menu', url: 'https://brownjugannarbor.com/pages/menu' };
const TIOS_MENU = {
  label: 'Tios online menu',
  url: 'https://www.toasttab.com/local/order/tios-mexican-cafe',
};
const CURRENT_GUIDE = {
  kind: 'community',
  label: 'Current Magazine: Happy hour guide',
  url: 'https://www.ecurrent.com/blue-book/happy-hour-a-guide/',
} as const;
const ASHLEYS = {
  kind: 'restaurant',
  label: "Ashley's: Happy hours & specials",
  url: 'https://ashleys.com/ann-arbor-state-street-district-ashley-s-happy-hours-specials',
} as const;

export const DEALS: Deal[] = [
  // ---------------------------------------------------------------- Restaurant sites
  {
    id: 'black-pearl-taco-tuesday',
    place: 'Black Pearl',
    area: 'Downtown',
    title: 'Taco Tuesday',
    details: '$7 à la carte tacos, and $3 off deconstructed carryout tacos.',
    items: [{ name: 'À la carte taco', price: 7 }],
    icon: 'dinner',
    image: {
      src: 'https://images.squarespace-cdn.com/content/v1/590b5d95d2b857ec8b67bea6/9c543c5d-9b35-4f6a-9743-b23cf50bd312/fishtacos.jpg?format=750w',
      alt: 'Fish tacos at Black Pearl',
      credit: 'Black Pearl Ann Arbor',
      creditUrl: 'https://www.blackpearlannarbor.com/weekly-specials',
    },
    windows: [{ days: ['tue'] }],
    source: {
      kind: 'restaurant',
      label: 'Black Pearl: Weekly specials',
      url: 'https://www.blackpearlannarbor.com/weekly-specials',
    },
    checked: CHECKED,
  },
  {
    id: 'black-pearl-happy-hour',
    place: 'Black Pearl',
    area: 'Downtown',
    title: 'Happy hour',
    details: 'Discounted appetizers. Its site gives no prices; LocalWiki lists 9 apps at $5–13.',
    items: [{ name: 'Happy hour appetizer (9 to pick from)', price: 5, priceMax: 13 }],
    icon: 'snacks',
    image: {
      src: 'https://images.squarespace-cdn.com/content/v1/590b5d95d2b857ec8b67bea6/dd653571-e493-426e-abeb-33286d6698ea/Featuring+the+fries+-+low+res-1.jpeg?format=750w',
      alt: 'Fries at Black Pearl',
      credit: 'Black Pearl Ann Arbor',
      creditUrl: 'https://www.blackpearlannarbor.com/weekly-specials',
    },
    windows: [
      { days: ['mon', 'tue', 'wed', 'thu'], start: '17:00', end: '18:00' },
      { days: ['fri', 'sat'], start: '16:00', end: '17:00' },
    ],
    conditions: 'Its site also lists Sunday 4–5 PM in one place; check before going.',
    source: {
      kind: 'restaurant',
      label: 'Black Pearl: Weekly specials',
      url: 'https://www.blackpearlannarbor.com/weekly-specials',
    },
    checked: CHECKED,
  },

  // ---------------------------------------------------------------- Campus (LocalWiki)
  {
    id: 'good-time-charleys-burger-thursday',
    place: "Good Time Charley's",
    area: 'Campus',
    title: 'Burger Thursday',
    details: '$7 burger.',
    items: [{ name: 'Burger', price: 7 }],
    icon: 'lunch',
    windows: [{ days: ['thu'], start: '17:00', end: '22:00' }],
    source: LOCALWIKI,
    checked: CHECKED,
  },
  {
    id: 'good-time-charleys-bingo-tendies',
    place: "Good Time Charley's",
    area: 'Campus',
    title: 'Tuesday bingo tendies',
    details: 'Chicken tenders during Tuesday bingo night.',
    items: [
      { name: 'Chicken tenders, 3 pieces', price: 5.5 },
      { name: 'Chicken tenders, 5 pieces', price: 6.5 },
    ],
    icon: 'snacks',
    windows: [{ days: ['tue'], start: '21:00', end: 'close' }],
    source: LOCALWIKI,
    checked: CHECKED,
  },
  {
    id: 'good-time-charleys-sunday-wings',
    place: "Good Time Charley's",
    area: 'Campus',
    title: 'Sunday game night',
    details: '$1 wings.',
    items: [{ name: 'Wing', price: 1 }],
    icon: 'snacks',
    windows: [{ days: ['sun'], start: '19:00', end: '01:00' }],
    source: LOCALWIKI,
    checked: CHECKED,
  },

  // ---------------------------------------------------------------- Downtown (LocalWiki)
  {
    id: 'aventura-happy-hour',
    place: 'Aventura',
    area: 'Downtown',
    title: 'Happy hour',
    details: 'A small set of tapas specials.',
    items: [{ name: 'Happy hour food special', price: 2, priceMax: 8 }],
    icon: 'snacks',
    windows: [
      { days: [...EVERY_DAY], start: '16:00', end: '18:00' },
      { days: [...EVERY_DAY], start: '21:00', end: 'close' },
    ],
    conditions: 'At the bar.',
    source: LOCALWIKI,
    checked: CHECKED,
  },
  {
    id: 'chapala-happy-hour',
    place: 'Chapala',
    area: 'Downtown',
    title: 'Happy hour',
    details: 'Small plates and starters.',
    items: [
      { name: 'Starter', price: 2, priceMax: 4 },
      { name: 'Small plate', price: 8 },
    ],
    icon: 'snacks',
    windows: [{ days: [...EVERY_DAY], start: '15:00', end: '18:00' }],
    source: LOCALWIKI,
    checked: CHECKED,
  },
  {
    id: 'chapala-taco-tuesday',
    place: 'Chapala',
    area: 'Downtown',
    title: 'Taco Tuesday',
    details: '$3 Mexican tacos.',
    items: [{ name: 'Mexican taco', price: 3 }],
    icon: 'dinner',
    windows: [{ days: ['tue'] }],
    source: LOCALWIKI,
    checked: CHECKED,
  },
  {
    id: 'frita-batidos-happy-hour',
    place: 'Frita Batidos',
    area: 'Downtown',
    title: 'Happy hour',
    details: 'Cuban snacks and fries, in the afternoon and again late at night.',
    items: [
      { name: 'Fries', price: 3.5, regularPrice: 4, regularSource: FRITA_MENU },
      { name: 'Mini Best Snack Ever', price: 4 },
      { name: 'Chicken Salsa Verde', price: 6.5 },
    ],
    icon: 'snacks',
    windows: [
      { days: ['mon', 'tue', 'wed', 'thu', 'sun'], start: '16:00', end: '18:00' },
      { days: [...EVERY_DAY], start: '23:00', end: 'close' },
    ],
    source: LOCALWIKI,
    checked: CHECKED,
  },
  {
    id: 'grizzly-peak-hoppy-hour',
    place: 'Grizzly Peak',
    area: 'Downtown',
    title: 'Hoppy hour',
    details: 'Appetizers and pizzas.',
    items: [
      { name: 'Appetizer', price: 8 },
      { name: 'Pizza', price: 10 },
    ],
    icon: 'dinner',
    windows: [{ days: [...WEEKDAYS_ONLY], start: '15:00', end: '18:00' }],
    source: LOCALWIKI,
    checked: CHECKED,
  },
  {
    id: 'jolly-pumpkin-happy-hour',
    place: 'Jolly Pumpkin',
    area: 'Downtown',
    title: 'Happy hour',
    details: 'Truffle fries and pizzas.',
    items: [
      { name: 'Truffle fries', price: 5 },
      { name: 'Pizza', price: 10 },
    ],
    icon: 'dinner',
    windows: [{ days: ['mon', 'tue', 'wed', 'thu'], start: '16:00', end: '18:00' }],
    source: LOCALWIKI,
    checked: CHECKED,
  },
  {
    id: 'mani-happy-hour',
    place: 'Mani Osteria',
    area: 'Downtown',
    title: 'Happy hour',
    details: 'Italian bar snacks.',
    items: [
      { name: 'Crostini', price: 4 },
      { name: 'Spuntini trio', price: 9 },
      { name: 'Salumi e formaggi', price: 14 },
    ],
    icon: 'snacks',
    windows: [
      { days: ['tue', 'wed', 'thu'], start: '16:00', end: '18:00' },
      { days: ['fri', 'sat', 'sun'], start: '15:00', end: '17:00' },
    ],
    conditions: 'Bar and patio.',
    source: LOCALWIKI,
    checked: CHECKED,
  },
  {
    id: 'pretzel-bell-happy-hour',
    place: 'Pretzel Bell',
    area: 'Downtown',
    title: 'Happy hour',
    details: 'Detroit-style pizzas.',
    items: [{ name: 'Detroit-style pizza', price: 11 }],
    icon: 'dinner',
    windows: [{ days: [...WEEKDAYS_ONLY], start: '16:00', end: '18:00' }],
    source: LOCALWIKI,
    checked: CHECKED,
  },
  {
    id: 'real-seafood-happy-hour',
    place: 'Real Seafood Company',
    area: 'Downtown',
    title: 'Happy hour',
    details: 'Select appetizers.',
    items: [{ name: 'Select appetizer', price: 6, priceMax: 8 }],
    icon: 'snacks',
    windows: [
      { days: ['mon', 'tue', 'wed', 'thu'], start: '16:00', end: '18:00' },
      { days: ['fri', 'sat'], start: '15:00', end: '18:00' },
    ],
    conditions: 'Bar area.',
    source: LOCALWIKI,
    checked: CHECKED,
  },
  {
    id: 'saigon-kitchen-happy-hour',
    place: 'Saigon Kitchen & Bar',
    area: 'Downtown',
    title: 'Happy hour',
    details: 'Pho with half a banh mi, plus other specials.',
    items: [{ name: 'Pho and half a banh mi', price: 14 }],
    icon: 'dinner',
    windows: [
      { days: [...EVERY_DAY], start: '16:00', end: '19:00' },
      { days: ['fri', 'sat'], start: '21:00', end: 'close' },
      { days: ['sun'] },
    ],
    source: LOCALWIKI,
    checked: CHECKED,
  },
  {
    id: 'slows-happy-hour',
    place: 'Slows Bar Bq',
    area: 'Downtown',
    title: 'Happy hour',
    details: 'Barbecue small plates.',
    items: [{ name: 'Small plate', price: 5 }],
    icon: 'snacks',
    windows: [{ days: [...WEEKDAYS_ONLY], start: '15:00', end: '18:00' }],
    source: LOCALWIKI,
    checked: CHECKED,
  },
  {
    id: 'garage-bar-happy-hour',
    place: 'The Garage Bar',
    area: 'Downtown',
    title: 'Happy hour',
    details: 'Select appetizers.',
    items: [{ name: 'Select appetizer', price: 5 }],
    icon: 'snacks',
    windows: [{ days: [...EVERY_DAY], start: '15:00', end: '18:00' }],
    source: LOCALWIKI,
    checked: CHECKED,
  },
  {
    id: 'circ-taco-tuesday',
    place: 'The Circ Bar',
    area: 'Downtown',
    title: 'Taco Tuesday',
    details: '$3 tacos all day.',
    items: [{ name: 'Taco', price: 3 }],
    icon: 'dinner',
    windows: [{ days: ['tue'] }],
    source: LOCALWIKI,
    checked: CHECKED,
  },
  {
    id: 'last-word-smash-burger',
    place: 'The Last Word',
    area: 'Downtown',
    title: 'Tuesday smash burgers',
    details: '$10 smash burger.',
    items: [{ name: 'Smash burger', price: 10 }],
    icon: 'lunch',
    windows: [{ days: ['tue'] }],
    source: LOCALWIKI,
    checked: CHECKED,
  },
  {
    id: 'ranch-happy-hour',
    place: 'The Ranch Honky Tonk',
    area: 'Downtown',
    title: 'Happy hour',
    details: 'Food specials such as elotes queso and carne asada fries.',
    items: [{ name: 'Food special', price: 5 }],
    icon: 'snacks',
    windows: [{ days: ['mon', 'tue', 'wed', 'thu'], start: '15:00', end: '18:00' }],
    source: LOCALWIKI,
    checked: CHECKED,
  },
  {
    id: 'union-rec-happy-hour',
    place: 'Union Rec',
    area: 'Downtown',
    title: 'Happy hour',
    details: 'Rotating food specials.',
    items: [{ name: 'Rotating food special', price: 5 }],
    icon: 'snacks',
    windows: [{ days: [...WEEKDAYS_ONLY], start: '14:00', end: '17:00' }],
    source: LOCALWIKI,
    checked: CHECKED,
  },

  // ---------------------------------------------------------------- Added 2026-12-09
  {
    id: 'ashleys-steak-night',
    place: "Ashley's",
    area: 'Campus',
    title: 'Steak Night',
    details: 'An 8 oz NY strip for $9.99, with every side discounted when you order the steak.',
    items: [{ name: '8 oz NY strip', price: 9.99 }],
    icon: 'dinner',
    windows: [{ days: ['wed'], start: '17:00', end: '22:00' }],
    source: ASHLEYS,
    checked: '2026-12-09',
  },
  {
    id: 'ashleys-lunch-specials',
    place: "Ashley's",
    area: 'Campus',
    title: '$8 lunch specials',
    details: 'Smash burger and fries, BLT and fries, soup and salad, and more, all $8.',
    items: [
      { name: 'Smash burger & fries', price: 8 },
      { name: 'BLT & fries', price: 8 },
      { name: 'Soup & salad', price: 8 },
    ],
    icon: 'lunch',
    windows: [{ days: [...WEEKDAYS_ONLY], start: '11:30', end: '15:00' }],
    source: ASHLEYS,
    checked: '2026-12-09',
  },
  {
    id: 'brown-jug-happy-hour',
    place: 'Brown Jug',
    area: 'Campus',
    title: 'Half-off appetizers',
    details:
      'Half off appetizers, priced here from the Brown Jug menu. Samplers and 2 lb wings excluded.',
    items: [
      { name: 'Basket of fries', price: 3, priceMax: 4 },
      { name: 'Fried pickles', price: 4, regularPrice: 8, regularSource: BROWN_JUG_MENU },
      { name: 'Onion rings', price: 4, regularPrice: 8, regularSource: BROWN_JUG_MENU },
      { name: 'Fried cheese sticks', price: 4.5, regularPrice: 9, regularSource: BROWN_JUG_MENU },
      {
        name: 'Fried mac & cheese bites',
        price: 4.5,
        regularPrice: 9,
        regularSource: BROWN_JUG_MENU,
      },
      { name: 'Chips and salsa', price: 4.5, regularPrice: 9, regularSource: BROWN_JUG_MENU },
      { name: 'Potato skins', price: 5, regularPrice: 10, regularSource: BROWN_JUG_MENU },
      { name: 'Jalapeño poppers', price: 5, regularPrice: 10, regularSource: BROWN_JUG_MENU },
      { name: 'Hummus', price: 5, regularPrice: 10, regularSource: BROWN_JUG_MENU },
      { name: 'Chicken wings, 1 lb', price: 6.5, regularPrice: 13, regularSource: BROWN_JUG_MENU },
      { name: 'Chicken tenders', price: 6.5, regularPrice: 13, regularSource: BROWN_JUG_MENU },
    ],
    icon: 'snacks',
    image: {
      src: 'https://cdn.shopify.com/s/files/1/0777/6085/6321/files/brownjug-hero.webp?v=1782940406&width=800',
      alt: 'The Brown Jug storefront on South University',
      credit: 'The Brown Jug',
      creditUrl: 'https://brownjugannarbor.com/',
    },
    windows: [{ days: [...MON_THU], start: '14:00', end: '16:00' }],
    conditions:
      "Dine-in only. LocalWiki and Current Magazine both list these hours; the Brown Jug's own site lists a 7–10 PM happy hour with rotating specials, so check first.",
    source: LOCALWIKI,
    checked: '2026-12-09',
  },
  {
    id: 'tios-queso',
    place: 'Tios Mexican Cafe',
    area: 'Downtown',
    title: 'Half-off queso',
    details: 'Half off queso and chips.',
    items: [{ name: 'Queso and chips', price: 5, regularPrice: 10, regularSource: TIOS_MENU }],
    icon: 'snacks',
    windows: [{ days: [...WEEKDAYS_ONLY], start: '15:00', end: '18:00' }],
    source: CURRENT_GUIDE,
    checked: '2026-12-09',
  },
];
