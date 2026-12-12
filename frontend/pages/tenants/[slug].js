import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ImageSlideshow from '@/components/ImageSlideshow';
import { api, getImageUrls, getMediaUrl } from '@/lib/api';

export default function TenantDetail({ tenant, notFound }) {
  const [previewOpen, setPreviewOpen] = useState(false);

  // Allow closing the cover lightbox modal with the Escape key
  useEffect(() => {
    if (!previewOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setPreviewOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewOpen]);

  if (notFound) {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-2xl px-6 py-24 text-center">
          <h1 className="font-display text-2xl font-semibold text-ink dark:text-night-ink">Tenant not found</h1>
          <p className="mt-2 text-sm text-ink-soft">This tenant may have moved or closed.</p>
          <Link href="/tenants" className="mt-6 inline-block text-sm font-medium text-maroon hover:underline">
            ← Back to directory
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  const {
    name,
    category,
    description,
    floor,
    unit_number,
    opening_hours,
    phone,
    logo_url,
    cover_url,
    rating,
    promotions,
  } = tenant;

  const coverImages = getImageUrls(cover_url);
  const coverSrc = getMediaUrl(coverImages[0]);
  const logoSrc = getMediaUrl(logo_url);
  const locationText = [floor, unit_number ? `Unit ${unit_number}` : null].filter(Boolean).join(' · ');

  return (
    <>
      <Head><title>{name} — MCP Mall</title></Head>
      <Navbar />

      <main className="mx-auto max-w-5xl px-6 py-10">
        <Link
          href="/tenants"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-maroon hover:underline"
        >
          ← Back to directory
        </Link>

        {/* Profile Hero Card */}
        <section className="mt-5 overflow-hidden rounded-xl2 border border-border bg-surface shadow-card dark:border-white/10 dark:bg-night-surface">
          <div className="grid md:grid-cols-12">
            {/* Poster / Cover Showcase — tampil utuh tanpa terpotong */}
            <div className="relative flex min-h-[280px] items-center justify-center overflow-hidden bg-maroon-soft/70 p-6 dark:bg-white/5 md:col-span-5 md:min-h-[380px]">
              {coverSrc ? (
                <>
                  {/* Soft ambient backdrop dari gambar yang sama */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverSrc}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-2xl"
                  />
                  <div className="group relative z-10 w-full overflow-hidden rounded-xl border border-white/40 bg-black/5 shadow-cardHover dark:border-white/10">
                    <ImageSlideshow
                      images={coverImages}
                      alt={`${name} cover`}
                      containerClassName="relative w-full"
                      className="block h-auto max-h-[70vh] w-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => setPreviewOpen(true)}
                      title="View full size"
                      className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2.5 py-1 font-mono text-[11px] text-white opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100"
                    >
                      Zoom
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center text-center">
                  <span className="font-display text-6xl font-semibold text-maroon/40">{name?.charAt(0) || '?'}</span>
                  <span className="mt-2 font-mono text-xs uppercase tracking-wider text-ink-soft/60">No poster uploaded</span>
                </div>
              )}
            </div>

            {/* Tenant Profile Identity & Quick Details */}
            <div className="flex flex-col justify-between p-6 md:col-span-7 md:p-8">
              <div>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-ivory p-2 shadow-sm dark:border-white/10 dark:bg-night-bg">
                    {logoSrc ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={logoSrc} alt={`${name} logo`} className="h-full w-full object-contain" />
                    ) : (
                      <span className="font-display text-3xl font-semibold text-maroon">{name?.charAt(0) || '?'}</span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {category && (
                        <span className="rounded-full bg-maroon-soft px-3 py-0.5 text-xs font-medium text-maroon dark:bg-maroon/20 dark:text-rose-200">
                          {category}
                        </span>
                      )}
                      {rating != null && (
                        <span className="rounded-full bg-gold-soft px-2.5 py-0.5 font-mono text-xs font-medium text-gold dark:bg-gold/15">
                          ★ {Number(rating).toFixed(1)} / 5
                        </span>
                      )}
                    </div>
                    <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink dark:text-night-ink md:text-4xl">
                      {name}
                    </h1>
                  </div>
                </div>

                {/* About */}
                <div className="mt-6 border-t border-border pt-5 dark:border-white/10">
                  <h2 className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink-soft/80 dark:text-night-ink/50">
                    About
                  </h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-soft dark:text-night-ink/75">
                    {description || 'No description available yet.'}
                  </p>
                </div>
              </div>

              {/* Profile Quick Info Grid */}
              <div className="mt-6 grid grid-cols-1 gap-3 border-t border-border pt-5 dark:border-white/10 sm:grid-cols-2">
                <ProfileStat label="Location" value={locationText} />
                <ProfileStat label="Opening hours" value={opening_hours} />
                <ProfileStat
                  label="Phone"
                  value={phone}
                  href={phone ? `tel:${phone.replace(/[^+\d]/g, '')}` : null}
                />
                <ProfileStat label="Category" value={category} />
              </div>
            </div>
          </div>
        </section>

        {/* Current Promotions */}
        {promotions?.length > 0 && (
          <section className="mt-10">
            <h2 className="font-display text-xl font-semibold text-ink dark:text-night-ink">
              Current Promotions
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {promotions.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl2 border border-border bg-surface p-5 shadow-card dark:border-white/10 dark:bg-night-surface"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-medium text-ink dark:text-night-ink">{p.title}</p>
                    {p.discount && (
                      <span className="shrink-0 rounded-full bg-gold-soft px-2.5 py-0.5 font-mono text-xs font-medium text-gold dark:bg-gold/15">
                        {p.discount}
                      </span>
                    )}
                  </div>
                  {p.description && (
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft dark:text-night-ink/65">
                      {p.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Lightbox Modal untuk melihat poster ukuran penuh */}
      {previewOpen && coverSrc && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="relative max-h-[90vh] max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="absolute -top-10 right-0 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white hover:bg-white/25"
            >
              Close ✕
            </button>
            <ImageSlideshow
              images={coverImages}
              alt={`${name} full cover`}
              containerClassName="relative mx-auto w-fit max-w-full"
              className="max-h-[85vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
            />
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}

function ProfileStat({ label, value, href }) {
  if (!value) return null;
  return (
    <div className="rounded-xl border border-border/80 bg-ivory/70 px-4 py-3 dark:border-white/10 dark:bg-night-bg/60">
      <p className="font-mono text-[10px] uppercase tracking-wider text-ink-soft/70 dark:text-night-ink/45">
        {label}
      </p>
      {href ? (
        <a href={href} className="mt-0.5 block text-sm font-medium text-maroon hover:underline">
          {value}
        </a>
      ) : (
        <p className="mt-0.5 text-sm font-medium text-ink dark:text-night-ink">{value}</p>
      )}
    </div>
  );
}

export async function getServerSideProps({ params }) {
  try {
    const tenant = await api.getTenant(params.slug);
    return { props: { tenant } };
  } catch {
    return { props: { notFound: true, tenant: null } };
  }
}