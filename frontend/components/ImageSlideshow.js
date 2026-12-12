import { useEffect, useState } from 'react';
import { getImageUrls, getMediaUrl } from '@/lib/api';

export default function ImageSlideshow({
  images,
  alt,
  className = '',
  containerClassName = 'relative inline-flex max-w-full',
  onError,
  onImageClick,
  autoPlay = false,
}) {
  const imageUrls = getImageUrls(images);
  const imageKey = imageUrls.join('|');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
    if (!autoPlay || imageUrls.length < 2) return undefined;

    const interval = setInterval(() => {
      setActiveIndex((index) => (index + 1) % imageUrls.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [imageKey, imageUrls.length, autoPlay]);

  if (imageUrls.length === 0) return null;

  return (
    <div className={containerClassName}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={imageUrls[activeIndex]}
        src={getMediaUrl(imageUrls[activeIndex])}
        alt={alt}
        onError={onError}
        onClick={onImageClick}
        onKeyDown={onImageClick ? (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onImageClick();
          }
        } : undefined}
        role={onImageClick ? 'button' : undefined}
        tabIndex={onImageClick ? 0 : undefined}
        aria-label={onImageClick ? `View ${alt}` : undefined}
        className={`${className}${onImageClick ? ' cursor-zoom-in' : ''}`}
      />
      {imageUrls.length > 1 && !autoPlay && (
        <>
          <button
            type="button"
            aria-label="Previous photo"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              setActiveIndex((index) => (index - 1 + imageUrls.length) % imageUrls.length);
            }}
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white shadow hover:bg-black/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              setActiveIndex((index) => (index + 1) % imageUrls.length);
            }}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white shadow hover:bg-black/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
          <span className="absolute bottom-2 right-2 rounded-full bg-black/65 px-2.5 py-1 font-mono text-[11px] text-white">
            {activeIndex + 1} / {imageUrls.length}
          </span>
        </>
      )}
    </div>
  );
}
