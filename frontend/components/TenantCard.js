import Link from 'next/link';
import { useState } from 'react';
import { getMediaUrl } from '@/lib/api';

export default function TenantCard({ tenant }) {
  const { slug, name, category, logo_url, floor, rating, is_featured } = tenant;
  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = getMediaUrl(logo_url);

  return (
    <Link
      href={`/tenants/${slug}`}
      className="group block overflow-hidden rounded-xl2 border border-border bg-surface shadow-card
                 transition-all duration-200 ease-smooth hover:-translate-y-1 hover:shadow-cardHover
                 dark:border-white/10 dark:bg-night-surface"
    >
      <div className="relative flex h-32 items-center justify-center bg-maroon-soft dark:bg-white/5">
        {imageUrl && !imageFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={`${name} logo`}
            className="h-14 w-14 object-contain"
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="font-display text-2xl font-semibold text-maroon">
            {name.charAt(0)}
          </span>
        )}

        {is_featured ? (
          <span className="absolute right-3 top-3 rounded-full bg-gold px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-ink">
            Featured
          </span>
        ) : null}
      </div>

      <div className="p-4">
        <p className="font-display text-base font-semibold text-ink dark:text-night-ink">
          {name}
        </p>
        <div className="mt-1 flex items-center justify-between">
          <span className="text-xs text-ink-soft dark:text-night-ink/60">
            {category} · {floor}
          </span>
          <span className="flex items-center gap-1 font-mono text-xs text-gold">
            ★ {Number(rating).toFixed(1)}
          </span>
        </div>
      </div>
    </Link>
  );
}
