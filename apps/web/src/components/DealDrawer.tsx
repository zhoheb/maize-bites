import { ExternalLink } from 'lucide-react';
import { useNow } from '../hooks/useNow';
import {
  dealStatus,
  formatClock,
  formatDays,
  formatHours,
  formatPrice,
  regularSources,
  savings,
  untilLabel,
  type Deal,
} from '../lib/deals';
import { DealCover } from './DealCover';
import { linkClass } from './forms';
import { Badge } from './ui/Badge';
import { Drawer } from './ui/Drawer';

const money = (n: number) => formatPrice({ price: n });

/** Everything about one deal: when it runs, each item's deal and regular price, and the source. */
export function DealDrawer({ deal, onClose }: { deal: Deal; onClose: () => void }) {
  const now = useNow();
  const status = dealStatus(deal, now);
  return (
    <Drawer title={`${deal.place}: ${deal.title}`} onClose={onClose}>
      <div className="-mx-5 -mt-5">
        <DealCover deal={deal} size="drawer" />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {status.state === 'now' && (
          <span className="text-sm font-semibold text-now-ink">
            On now · {untilLabel(status.window)}
          </span>
        )}
        {status.state === 'later' && status.window.start !== undefined && (
          <span className="text-sm font-semibold text-soon-ink">
            Starts {formatClock(status.window.start)} today
          </span>
        )}
        {status.state === 'off' && <span className="text-sm text-ink-3">Not on right now</span>}
        {deal.source.kind === 'community' && <Badge tone="muted">Unverified</Badge>}
      </div>
      <h2 className="mt-1 font-display text-2xl leading-8 font-bold tracking-[-0.02em] text-ink">
        {deal.place}
      </h2>
      <p className="text-base text-ink-2">
        {deal.title} · {deal.area}
      </p>
      <p className="mt-3 text-sm leading-5 text-ink-2">{deal.details}</p>

      <h3 className="mt-6 text-sm font-semibold text-ink">Prices</h3>
      <table className="mt-2 w-full text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs text-ink-3">
            <th scope="col" className="py-1.5 pr-2 font-medium">
              Item
            </th>
            <th scope="col" className="py-1.5 pr-2 text-right font-medium">
              Regular
            </th>
            <th scope="col" className="py-1.5 text-right font-medium">
              Deal
            </th>
          </tr>
        </thead>
        <tbody>
          {deal.items.map((item) => {
            const saved = savings(item);
            return (
              <tr key={item.name} className="border-b border-line align-top">
                <th scope="row" className="py-2 pr-2 text-left font-normal text-ink">
                  {item.name}
                  {saved && (
                    <span className="block text-xs text-now-ink">
                      Save {money(saved.dollars)} ({saved.percent}%)
                    </span>
                  )}
                </th>
                <td className="tabular py-2 pr-2 text-right text-ink-3">
                  {item.regularPrice !== undefined ? (
                    <s>{money(item.regularPrice)}</s>
                  ) : (
                    'Not listed'
                  )}
                </td>
                <td className="tabular py-2 text-right font-semibold text-ink">
                  {formatPrice(item)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {regularSources(deal).length > 0 && (
        <p className="mt-2 text-xs leading-4 text-ink-3">
          Regular prices from{' '}
          {regularSources(deal).map((src, i) => (
            <span key={src.url}>
              {i > 0 && ', '}
              <a href={src.url} target="_blank" rel="noreferrer" className={linkClass}>
                {src.label}
              </a>
            </span>
          ))}
          .
        </p>
      )}

      <h3 className="mt-6 text-sm font-semibold text-ink">When</h3>
      <ul className="mt-2 space-y-1 text-sm text-ink-2">
        {deal.windows.map((w, i) => (
          <li key={i} className="tabular">
            {formatDays(w.days)} · {formatHours(w)}
          </li>
        ))}
      </ul>
      {deal.conditions && <p className="mt-2 text-sm text-ink-3">{deal.conditions}</p>}

      <h3 className="mt-6 text-sm font-semibold text-ink">Source</h3>
      <p className="mt-2 text-sm text-ink-2">
        <a
          href={deal.source.url}
          target="_blank"
          rel="noreferrer"
          className={`${linkClass} inline-flex items-center gap-1`}
        >
          {deal.source.label}
          <ExternalLink aria-hidden="true" className="size-3.5" />
        </a>
        <span className="text-ink-3"> · checked {deal.checked}</span>
      </p>
      {deal.source.kind === 'community' && (
        <p className="mt-1 text-xs leading-4 text-ink-3">
          From a community list anyone can edit. Check with the restaurant before you go.
        </p>
      )}
      {deal.image && (
        <p className="mt-4 text-xs text-ink-3">
          Photo:{' '}
          {deal.image.creditUrl ? (
            <a href={deal.image.creditUrl} target="_blank" rel="noreferrer" className={linkClass}>
              {deal.image.credit}
            </a>
          ) : (
            deal.image.credit
          )}
        </p>
      )}
    </Drawer>
  );
}
