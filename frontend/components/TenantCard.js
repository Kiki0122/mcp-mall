import Link from 'next/link';
import { useState } from 'react';
import { getMediaUrl } from '@/lib/api';

export default function TenantCard({ tenant }) {
  const {
    slug,
    name,
    category,
    logo_url,
    floor,
    rating,
    is_featured,
  } = tenant;

  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = getMediaUrl(logo_url);

  return (
    <Link
      href={`/tenants/${slug}`}
      className="
        group
        block
        overflow-hidden
        rounded-2xl
        border
        border-border
        bg-surface
        shadow-card
        transition-all
        duration-300
        ease-smooth
        hover:-translate-y-1
        hover:shadow-cardHover
        dark:border-white/10
        dark:bg-night-surface
      "
    >
      {/* Area gambar dibuat lebih tinggi dan memenuhi lebar card */}
      <div
        className="
          relative
          h-56
          w-full
          overflow-hidden
          bg-maroon-soft
          dark:bg-white/5
        "
      >
        {imageUrl && !imageFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={`${name} image`}
            width="900"
            height="560"
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
            className="
              h-full
              w-full
              object-cover
              object-center
              transition-transform
              duration-500
              ease-out
              group-hover:scale-105
            "
          />
        ) : (
          <div
            className="
              flex
              h-full
              w-full
              items-center
              justify-center
              bg-maroon-soft
              dark:bg-white/5
            "
          >
            <div
              className="
                flex
                h-28
                w-28
                items-center
                justify-center
                rounded-full
                bg-white/70
                font-display
                text-5xl
                font-semibold
                text-maroon
                shadow-sm
                dark:bg-white/10
              "
            >
              {name?.charAt(0)?.toUpperCase() || '?'}
            </div>
          </div>
        )}

        {/* Badge Featured diperbesar agar seimbang dengan ukuran gambar */}
        {is_featured ? (
          <span
            className="
              absolute
              right-4
              top-4
              rounded-full
              bg-gold
              px-3.5
              py-1.5
              font-mono
              text-xs
              font-semibold
              uppercase
              tracking-wide
              text-ink
              shadow-md
            "
          >
            Featured
          </span>
        ) : null}

        {/* Overlay ringan agar transisi card terasa lebih premium */}
        <div
          className="
            pointer-events-none
            absolute
            inset-0
            bg-black/0
            transition-colors
            duration-300
            group-hover:bg-black/[0.03]
          "
        />
      </div>

      {/* Konten card */}
      <div className="p-5">
        <h3
          className="
            font-display
            text-xl
            font-semibold
            leading-tight
            text-ink
            transition-colors
            duration-200
            group-hover:text-maroon
            dark:text-night-ink
          "
        >
          {name}
        </h3>

        <div
          className="
            mt-3
            flex
            items-center
            justify-between
            gap-4
          "
        >
          <span
            className="
              min-w-0
              truncate
              text-sm
              text-ink-soft
              dark:text-night-ink/60
            "
          >
            {category} · {floor}
          </span>

          <span
            className="
              flex
              shrink-0
              items-center
              gap-1.5
              font-mono
              text-sm
              font-medium
              text-gold
            "
          >
            ★ {Number(rating || 0).toFixed(1)}
          </span>
        </div>

        {/* Tombol view dibuat lebih besar dan proporsional */}
        <div
          className="
            mt-5
            flex
            items-center
            justify-center
            rounded-xl
            bg-maroon
            px-4
            py-2.5
            text-sm
            font-semibold
            text-white
            transition-all
            duration-200
            group-hover:bg-maroon-dark
          "
        >
          View Tenant
        </div>
      </div>
    </Link>
  );
}
