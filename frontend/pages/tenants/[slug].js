import Head from 'next/head';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { api, getMediaUrl } from '@/lib/api';

export default function TenantDetail({ tenant, notFound }) {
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

  const { name, category, description, floor, unit_number, opening_hours, phone, logo_url, cover_url, rating, promotions } = tenant;

  return (
    <>
      <Head><title>{name} — MCP Mall</title></Head>
      <Navbar />

      <main>
        <div className="relative h-56 w-full bg-maroon-soft dark:bg-white/5 md:h-72">
          {cover_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={getMediaUrl(cover_url)} alt={`${name} cover`} className="h-full w-full object-cover" />
          ) : null}
        </div>

        <div className="mx-auto max-w-4xl px-6">
          <div className="-mt-12 flex items-end gap-5">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-4 border-ivory bg-surface shadow-card dark:border-night-bg dark:bg-night-surface">
              {logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={getMediaUrl(logo_url)} alt={`${name} logo`} className="h-14 w-14 object-contain" />
              ) : (
                <span className="font-display text-3xl font-semibold text-maroon">{name.charAt(0)}</span>
              )}
            </div>
            <div className="pb-2">
              <Link href="/tenants" className="text-xs font-medium text-maroon hover:underline">← Back to directory</Link>
              <h1 className="font-display text-3xl font-semibold text-ink dark:text-night-ink">{name}</h1>
            </div>
          </div>

          <div className="mt-8 grid gap-10 md:grid-cols-3">
            <div className="md:col-span-2">
              <h2 className="font-display text-lg font-semibold text-ink dark:text-night-ink">About</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-soft dark:text-night-ink/70">{description}</p>

              {promotions?.length > 0 && (
                <div className="mt-8">
                  <h2 className="font-display text-lg font-semibold text-ink dark:text-night-ink">Current Promotions</h2>
                  <div className="mt-3 space-y-3">
                    {promotions.map((p) => (
                      <div key={p.id} className="rounded-xl2 border border-border p-4 dark:border-white/10">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-ink dark:text-night-ink">{p.title}</p>
                          <span className="rounded-full bg-gold-soft px-2 py-0.5 font-mono text-xs text-gold">{p.discount}</span>
                        </div>
                        <p className="mt-1 text-sm text-ink-soft dark:text-night-ink/60">{p.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <aside className="space-y-4 rounded-xl2 border border-border p-5 h-fit dark:border-white/10">
              <InfoRow label="Category" value={category} />
              <InfoRow label="Floor" value={`${floor}${unit_number ? ` · Unit ${unit_number}` : ''}`} />
              <InfoRow label="Opening hours" value={opening_hours} />
              <InfoRow label="Phone" value={phone} />
              <InfoRow label="Rating" value={`★ ${Number(rating).toFixed(1)} / 5`} />
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

function InfoRow({ label, value }) {
  if (!value) return null;
  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-wide text-ink-soft/70 dark:text-night-ink/40">{label}</p>
      <p className="text-sm font-medium text-ink dark:text-night-ink">{value}</p>
    </div>
  );
}

export async function getServerSideProps({ params }) {
  try {
    const tenant = await api.getTenant(params.slug);
    return { props: { tenant } };
  } catch (err) {
    return { props: { notFound: true, tenant: null } };
  }
}
