import Link from 'next/link';

export default function PromotionCard({ promotion }) {
  const { title, description, discount, tenant_name, tenant_slug, end_date } = promotion;
  const endDate = end_date ? new Date(end_date) : null;
  const formattedEndDate =
    endDate && !Number.isNaN(endDate.getTime())
      ? endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      : null;

  const content = (
    <div
      className="flex items-center gap-4 rounded-xl2 border border-border bg-surface p-5 shadow-card
                 transition-shadow duration-200 hover:shadow-cardHover dark:border-white/10 dark:bg-night-surface"
    >
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gold-soft font-display text-sm font-semibold text-gold">
        {discount || 'Promo'}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-base font-semibold text-ink dark:text-night-ink">{title}</p>
        <p className="text-xs text-ink-soft dark:text-night-ink/60">
          {tenant_name || 'Mall-wide promotion'}
        </p>
        <p className="mt-1 line-clamp-2 text-sm text-ink-soft dark:text-night-ink/70">{description}</p>
        {formattedEndDate && (
          <p className="mt-2 font-mono text-[11px] text-ink-soft/70 dark:text-night-ink/40">
            Ends {formattedEndDate}
          </p>
        )}
      </div>
    </div>
  );

  return tenant_slug ? <Link href={`/tenants/${tenant_slug}`}>{content}</Link> : content;
}
