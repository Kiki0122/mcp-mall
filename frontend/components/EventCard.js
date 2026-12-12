import { useEffect, useState } from 'react';
import { getImageUrls } from '@/lib/api';
import ImageSlideshow from '@/components/ImageSlideshow';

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
  const hasImages = getImageUrls(banner_url).length > 0;
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (!previewOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setPreviewOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [previewOpen]);

  return (
    <article className="overflow-hidden rounded-xl2 border border-border bg-surface shadow-card
                          transition-shadow duration-200 hover:shadow-cardHover dark:border-white/10 dark:bg-night-surface">
      <div className="relative h-56 bg-maroon-soft dark:bg-white/5">
        {hasImages ? (
          <ImageSlideshow
            images={banner_url}
            alt={title}
            onImageClick={() => setPreviewOpen(true)}
            containerClassName="relative h-full w-full"
            className="h-full w-full object-contain"
          />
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

      {previewOpen && hasImages && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} photos`}
          onClick={() => setPreviewOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-[90vw]"
          >
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              aria-label="Close event photos"
              className="absolute -top-10 right-0 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white hover:bg-white/25"
            >
              Close ✕
            </button>
            <ImageSlideshow
              images={banner_url}
              alt={`${title} full size`}
              containerClassName="relative mx-auto w-fit max-w-full"
              className="block h-auto max-h-[85vh] w-auto max-w-[90vw] rounded-xl object-contain shadow-2xl"
            />
          </div>
        </div>
      )}
    </article>
  );
}
