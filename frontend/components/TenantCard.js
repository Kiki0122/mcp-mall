import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getImageUrls, getMediaUrl } from '@/lib/api';
import ImageSlideshow from '@/components/ImageSlideshow';

export default function TenantCard({ tenant }) {
  const { slug, name, category, logo_url, cover_url, floor, rating, is_featured } = tenant;

  const [imageFailed, setImageFailed] = useState(false);
  const coverImages = getImageUrls(cover_url);
  const imageUrls = coverImages.length ? coverImages : getImageUrls(logo_url);
  const imageUrl = getMediaUrl(imageUrls[0]);
  const metaLabel = [category, floor].filter(Boolean).join(' · ');

  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  return (
    <article
      className="group overflow-hidden rounded-2xl border border-border bg-surface shadow-card
                 transition-all duration-300 ease-smooth hover:-translate-y-1 hover:shadow-cardHover
                 dark:border-white/10 dark:bg-night-surface"
    >
      <div className="relative h-56 w-full overflow-hidden bg-maroon-soft dark:bg-white/5">
        {imageUrl && !imageFailed ? (
          <ImageSlideshow
            images={imageUrls}
            alt={`${name} image`}
            autoPlay
            onError={() => setImageFailed(true)}
            containerClassName="relative h-full w-full"
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-maroon-soft dark:bg-white/5">
            <div className="flex h-28 w-28 items-center justify-center rounded-full bg-white/70 font-display text-5xl font-semibold text-maroon shadow-sm dark:bg-white/10">
              {name?.charAt(0)?.toUpperCase() || '?'}
            </div>
          </div>
        )}

        {Boolean(is_featured) && (
          <span className="absolute right-4 top-4 rounded-full bg-gold px-3.5 py-1.5 font-mono text-xs font-semibold uppercase tracking-wide text-ink shadow-md">
            Featured
          </span>
        )}

        <div className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/[0.03]" />
      </div>

      <div className="p-5">
        <h3 className="font-display text-xl font-semibold leading-tight text-ink dark:text-night-ink">
          <Link href={`/tenants/${slug}`} className="transition-colors duration-200 hover:text-maroon">
            {name}
          </Link>
        </h3>

        <div className="mt-3 flex items-center justify-between gap-4">
          <span className="min-w-0 truncate text-sm text-ink-soft dark:text-night-ink/60">
            {metaLabel}
          </span>
          <span className="flex shrink-0 items-center gap-1.5 font-mono text-sm font-medium text-gold">
            ★ {Number(rating || 0).toFixed(1)}
          </span>
        </div>

        <Link
          href={`/tenants/${slug}`}
          className="mt-5 flex items-center justify-center rounded-xl bg-maroon px-4 py-2.5 text-sm font-semibold text-white transition-all duration-200 group-hover:bg-maroon-dark"
        >
          View Tenant
        </Link>
      </div>
    </article>
  );
}
