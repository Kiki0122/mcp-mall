import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getImageUrls } from '@/lib/api';
import ImageSlideshow from '@/components/ImageSlideshow';

export default function PromotionCard({ promotion, featured = false }) {
  const { title, description, discount, tenant_name, tenant_slug, start_date, end_date, banner_url } = promotion;
  const [isOpen, setIsOpen] = useState(false);
  const bannerImages = getImageUrls(banner_url);
  const hasImages = bannerImages.length > 0;
  const formatDate = (value) => {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? null
      : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };
  const startDate = formatDate(start_date);
  const endDate = formatDate(end_date);

  useEffect(() => {
    if (!isOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const content = (
    <div
      className="overflow-hidden rounded-xl2 border border-border bg-surface shadow-card
                 transition-shadow duration-200 hover:shadow-cardHover dark:border-white/10 dark:bg-night-surface"
    >
      {hasImages && (
        <ImageSlideshow
          images={bannerImages}
          alt={`${title} promotion`}
          onImageClick={() => setIsOpen(true)}
          containerClassName={`relative w-full ${featured ? 'h-56' : 'h-40'}`}
          className="h-full w-full bg-maroon-soft object-contain dark:bg-white/5"
        />
      )}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setIsOpen(true)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setIsOpen(true);
          }
        }}
        className="flex cursor-pointer items-center gap-4 p-5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-maroon"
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
          {endDate && (
            <p className="mt-2 font-mono text-[11px] text-ink-soft/70 dark:text-night-ink/40">
              Ends {endDate}
            </p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={() => setIsOpen(true)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setIsOpen(true);
          }
        }}
        className="cursor-pointer rounded-xl2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon"
      >
        {content}
      </div>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="promotion-dialog-title"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className={`relative max-h-[85vh] overflow-y-auto rounded-xl2 border border-border bg-surface shadow-2xl dark:border-white/10 dark:bg-night-surface ${
              hasImages ? 'w-fit max-w-[90vw]' : 'w-full max-w-xl'
            }`}
          >
            {hasImages && (
              <>
                <ImageSlideshow
                  images={bannerImages}
                  alt={`${title} promotion`}
                  containerClassName="relative mx-auto w-fit max-w-full"
                  className="block h-auto max-h-[70vh] w-auto max-w-[90vw] bg-maroon-soft object-contain dark:bg-white/5"
                />
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close promotion details"
                  className="absolute right-3 top-3 rounded-full bg-black/60 px-3 py-1.5 text-sm text-white hover:bg-black/80"
                >
                  ✕
                </button>
              </>
            )}
            <div className="p-6">
              {!hasImages && (
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close promotion details"
                  className="float-right rounded-full px-2 py-1 text-lg text-ink-soft hover:bg-maroon-soft dark:text-night-ink"
                >
                  ✕
                </button>
              )}
              <div className="flex flex-wrap items-center gap-3">
                {discount && (
                  <span className="rounded-full bg-gold-soft px-3 py-1 font-mono text-sm font-semibold text-gold">
                    {discount}
                  </span>
                )}
                <span className="text-sm text-ink-soft dark:text-night-ink/60">
                  {tenant_name || 'Mall-wide promotion'}
                </span>
              </div>
              <h2 id="promotion-dialog-title" className="mt-3 pr-8 font-display text-2xl font-semibold text-ink dark:text-night-ink">
                {title}
              </h2>
              {(startDate || endDate) && (
                <p className="mt-2 font-mono text-xs text-ink-soft dark:text-night-ink/60">
                  {startDate && endDate ? `${startDate} — ${endDate}` : startDate || endDate}
                </p>
              )}
              {description && (
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink-soft dark:text-night-ink/75">
                  {description}
                </p>
              )}
              {tenant_slug && (
                <Link
                  href={`/tenants/${tenant_slug}`}
                  onClick={() => setIsOpen(false)}
                  className="mt-5 inline-flex text-sm font-medium text-maroon hover:underline"
                >
                  View tenant →
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
