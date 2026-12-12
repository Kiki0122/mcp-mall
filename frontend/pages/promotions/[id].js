import Head from 'next/head';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ImageSlideshow from '@/components/ImageSlideshow';
import { api, getImageUrls } from '@/lib/api';

function formatDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? null
    : date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

export default function PromotionDetail({ promotion, notFound }) {
  if (notFound) {
    return (
      <>
        <Head><title>Promotion not found — MCP Mall</title></Head>
        <Navbar />
        <main className="mx-auto max-w-2xl px-6 py-24 text-center">
          <h1 className="font-display text-2xl font-semibold text-ink dark:text-night-ink">Promotion not found</h1>
          <p className="mt-2 text-sm text-ink-soft">This promotion may have ended or been removed.</p>
          <Link href="/promotions" className="mt-6 inline-block text-sm font-medium text-maroon hover:underline">
            ← Back to promotions
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  const startDate = formatDate(promotion.start_date);
  const endDate = formatDate(promotion.end_date);

  return (
    <>
      <Head><title>{promotion.title} — MCP Mall Promotions</title></Head>
      <Navbar />

      <main className="mx-auto max-w-5xl px-6 py-10">
        <Link href="/promotions" className="inline-flex items-center gap-1.5 text-sm font-medium text-maroon hover:underline">
          ← Back to promotions
        </Link>

        <article className="mt-5 overflow-hidden rounded-xl2 border border-border bg-surface shadow-card dark:border-white/10 dark:bg-night-surface">
          {getImageUrls(promotion.banner_url).length > 0 && (
            <ImageSlideshow
              images={promotion.banner_url}
              alt={`${promotion.title} promotion`}
              containerClassName="relative mx-auto w-full"
              className="max-h-[520px] w-full bg-maroon-soft object-contain dark:bg-white/5"
            />
          )}
          <div className="p-6 md:p-10">
            <div className="flex flex-wrap items-center gap-3">
              {promotion.discount && (
                <span className="rounded-full bg-gold-soft px-3 py-1 font-mono text-sm font-semibold text-gold">
                  {promotion.discount}
                </span>
              )}
              <span className="text-sm text-ink-soft dark:text-night-ink/60">
                {promotion.tenant_name || 'Mall-wide promotion'}
              </span>
            </div>
            <h1 className="mt-4 font-display text-3xl font-semibold text-ink dark:text-night-ink md:text-4xl">
              {promotion.title}
            </h1>
            {startDate && endDate && (
              <p className="mt-3 font-mono text-sm text-ink-soft dark:text-night-ink/60">
                {startDate} — {endDate}
              </p>
            )}
            {promotion.description && (
              <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-ink-soft dark:text-night-ink/75">
                {promotion.description}
              </p>
            )}
            {promotion.tenant_slug && (
              <Link
                href={`/tenants/${promotion.tenant_slug}`}
                className="mt-8 inline-flex rounded-full bg-maroon px-5 py-2.5 text-sm font-medium text-white hover:bg-maroon-dark"
              >
                View tenant
              </Link>
            )}
          </div>
        </article>
      </main>

      <Footer />
    </>
  );
}

export async function getServerSideProps({ params }) {
  try {
    const promotion = await api.getPromotion(params.id);
    return { props: { promotion, notFound: false } };
  } catch {
    return { props: { promotion: null, notFound: true } };
  }
}
