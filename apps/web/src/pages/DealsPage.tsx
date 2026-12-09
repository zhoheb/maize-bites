import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { DealCover } from '../components/DealCover';
import { DealDrawer } from '../components/DealDrawer';
import { Badge } from '../components/ui/Badge';
import { Chip } from '../components/ui/Chip';
import { cx } from '../components/ui/cx';
import { SectionHeader } from '../components/ui/SectionHeader';
import { useNow } from '../hooks/useNow';
import { DEALS } from '../lib/deals-data';
import {
  DEAL_AREAS,
  dealStatus,
  formatClock,
  formatSchedule,
  groupDeals,
  untilLabel,
  type Deal,
} from '../lib/deals';

type Variant = 'now' | 'later' | 'muted';

function DealCard({
  deal,
  variant,
  now,
  onOpen,
}: {
  deal: Deal;
  variant: Variant;
  now: Date;
  onOpen: (id: string) => void;
}) {
  const status = dealStatus(deal, now);
  const muted = variant === 'muted';
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      data-deal-id={deal.id}
      data-variant={variant}
      onClick={() => {
        onOpen(deal.id);
      }}
      className={cx(
        'block w-full overflow-hidden rounded-card border text-left transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-lift',
        muted ? 'border-line bg-sunken' : 'border-line bg-card shadow-card',
      )}
    >
      <DealCover deal={deal} muted={muted} />
      <div
        className={cx(
          'border-t-4 px-4 py-3',
          variant === 'now' ? 'border-now' : variant === 'later' ? 'border-soon' : 'border-line',
        )}
      >
        <div className="flex min-h-5 flex-wrap items-center gap-2">
          {status.state === 'now' && (
            <span className="text-xs font-semibold text-now-ink">
              On now · {untilLabel(status.window)}
            </span>
          )}
          {status.state === 'later' && status.window.start !== undefined && (
            <span className="text-xs font-semibold text-soon-ink">
              Starts {formatClock(status.window.start)}
            </span>
          )}
          {deal.source.kind === 'community' && <Badge tone="muted">Unverified</Badge>}
        </div>
        <h3
          className={cx(
            'mt-1 text-base leading-6 font-semibold',
            muted ? 'text-ink-2' : 'text-ink',
          )}
        >
          {deal.place} <span className="font-normal text-ink-3">· {deal.title}</span>
        </h3>
        <p className={cx('mt-0.5 text-sm leading-5', muted ? 'text-ink-3' : 'text-ink-2')}>
          {deal.details}
        </p>
        <p className="mt-1.5 text-sm leading-5 text-ink-3">
          <span className="tabular">{formatSchedule(deal)}</span> · {deal.area}
        </p>
      </div>
    </button>
  );
}

function DealGrid({
  deals,
  variant,
  now,
  onOpen,
}: {
  deals: Deal[];
  variant: Variant;
  now: Date;
  onOpen: (id: string) => void;
}) {
  return (
    <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {deals.map((deal) => (
        <li key={deal.id}>
          <DealCard deal={deal} variant={variant} now={now} onOpen={onOpen} />
        </li>
      ))}
    </ul>
  );
}

export function DealsPage() {
  const now = useNow();
  const [params, setParams] = useSearchParams();
  const [area, setArea] = useState<(typeof DEAL_AREAS)[number] | null>(null);
  const areas = useMemo(() => DEAL_AREAS.filter((a) => DEALS.some((d) => d.area === a)), []);
  const shown = area ? DEALS.filter((d) => d.area === area) : DEALS;
  const groups = groupDeals(shown, now);
  const open = DEALS.find((d) => d.id === params.get('deal')) ?? null;
  const openDeal = (id: string) => {
    setParams({ deal: id });
  };
  const close = () => {
    setParams({});
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-[2rem] leading-9 font-bold tracking-[-0.02em] text-ink">
        Food deals
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-6 text-ink-2">
        Recurring specials at Ann Arbor restaurants, every food item under $15. Tap a deal for its
        prices and source. Restaurants change these often, so check before you go. Deals marked
        Unverified come from a community list anyone can edit.
      </p>

      <div role="group" aria-label="Area" className="mt-6 flex flex-wrap gap-2">
        <Chip
          pressed={area === null}
          onClick={() => {
            setArea(null);
          }}
        >
          All areas
        </Chip>
        {areas.map((a) => (
          <Chip
            key={a}
            pressed={area === a}
            onClick={() => {
              setArea(area === a ? null : a);
            }}
          >
            {a}
          </Chip>
        ))}
      </div>

      <section aria-labelledby="deals-now" className="mt-8">
        <SectionHeader id="deals-now" live count={groups.now.length}>
          On now
        </SectionHeader>
        {groups.now.length > 0 ? (
          <DealGrid deals={groups.now} variant="now" now={now} onOpen={openDeal} />
        ) : (
          <p className="mt-3 text-sm text-ink-3">No deals running right now.</p>
        )}
      </section>

      {groups.later.length > 0 && (
        <section aria-labelledby="deals-later" className="mt-8">
          <SectionHeader id="deals-later" count={groups.later.length}>
            Later today
          </SectionHeader>
          <DealGrid deals={groups.later} variant="later" now={now} onOpen={openDeal} />
        </section>
      )}

      <section aria-labelledby="deals-all" className="mt-10">
        <SectionHeader id="deals-all" hint="every day, by place" count={groups.all.length}>
          All deals
        </SectionHeader>
        <DealGrid deals={groups.all} variant="muted" now={now} onOpen={openDeal} />
      </section>

      {open && <DealDrawer deal={open} onClose={close} />}
    </div>
  );
}
