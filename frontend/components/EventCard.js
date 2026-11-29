import { getMediaUrl } from '@/lib/api';

function formatDateRange(start, end) {
  const s = new Date(start);
  const e = new Date(end);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 'TBA';

  const opts = { month: 'short', day: 'numeric' };
  const startLabel = s.toLocaleDateString('en-US', opts);
  const endLabel = e.toLocaleDateString('en-US', opts);
  return startLabel === endLabel ? startLabel : `${startLabel} – ${endLabel}`;
}

export default function EventCard({ event }) {
  const { title, description, banner_url, location, start_date, end_date } = event;

  return (
    <article className="overflow-hidden rounded-xl2 border border-border bg-surface shadow-card
                          transition-shadow duration-200 hover:shadow-cardHover dark:border-white/10 dark:bg-night-surface">
      <div className="relative h-40 bg-maroon-soft dark:bg-white/5">
        {banner_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={getMediaUrl(banner_url)} alt={title} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-3xl text-maroon">MCP</div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-maroon-dark px-3 py-1 font-mono text-[11px] text-white">
          {formatDateRange(start_date, end_date)}
        </span>
      </div>
      <div className="p-5">
        <h3 className="font-display text-lg font-semibold text-ink dark:text-night-ink">{title}</h3>
        {location ? (
          <p className="mt-1 font-mono text-xs text-ink-soft dark:text-night-ink/50">{location}</p>
        ) : null}
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-soft line-clamp-6 dark:text-night-ink/70">
          {description}
        </p>
      </div>
    </article>
  );
}
