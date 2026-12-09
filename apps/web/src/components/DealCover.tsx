import { useState } from 'react';
import { FOOD_ICONS } from '../lib/food-icons';
import { formatPrice, lowestPrice, type Deal } from '../lib/deals';
import { cx } from './ui/cx';

// The meal tints the event list uses, so a deal without a photo still reads as food at a glance.
const TINTS: Record<Deal['icon'], string> = {
  snacks: 'bg-meal-snacks text-meal-snacks-ink',
  lunch: 'bg-meal-lunch text-meal-lunch-ink',
  dinner: 'bg-meal-dinner text-meal-dinner-ink',
  dessert: 'bg-meal-snacks text-meal-snacks-ink',
  food: 'bg-meal-other text-meal-other-ink',
};

/**
 * The top of a deal card: the restaurant's photo when we have one we may show, otherwise a
 * tinted band with a food icon. Both carry the lowest deal price.
 */
export function DealCover({
  deal,
  size = 'card',
  muted = false,
}: {
  deal: Deal;
  size?: 'card' | 'drawer';
  /** Neutral instead of tinted, for the review list. */
  muted?: boolean;
}) {
  const Icon = FOOD_ICONS[deal.icon];
  // A photo hosted on the restaurant's site can move or vanish; fall back to the icon then.
  const [failed, setFailed] = useState(false);
  const from = formatPrice({ price: lowestPrice(deal) });
  const height = size === 'card' ? 'h-28' : 'h-44';
  const price = (
    <span className="absolute right-3 bottom-3 rounded-full bg-card px-2.5 py-1 text-sm font-semibold text-ink shadow-card">
      from {from}
    </span>
  );
  if (deal.image && !failed) {
    return (
      <div className={cx('relative overflow-hidden bg-sunken', height)}>
        <img
          src={deal.image.src}
          alt={deal.image.alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => {
            setFailed(true);
          }}
          className={cx('size-full object-cover', muted && 'grayscale')}
        />
        {price}
      </div>
    );
  }
  return (
    <div
      aria-hidden="true"
      className={cx(
        'relative grid place-items-center',
        height,
        muted ? 'bg-sunken text-ink-3' : TINTS[deal.icon],
      )}
    >
      <Icon className={size === 'card' ? 'size-9' : 'size-12'} strokeWidth={1.5} />
      {price}
    </div>
  );
}
