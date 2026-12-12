import Head from 'next/head';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Hero from '@/components/Hero';
import TenantCard from '@/components/TenantCard';
import EventCard from '@/components/EventCard';
import PromotionCard from '@/components/PromotionCard';
import { api } from '@/lib/api';

export default function Home({ featuredTenants, upcomingEvents, activePromotions }) {
  return (
    <>
      <Head>
        <title>MCP Mall — Shopping, Dining & Entertainment</title>
      </Head>

      <Navbar />

      <main>
        <Hero />

        {/* Featured tenants */}
        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-maroon">Featured</span>
              <h2 className="mt-2 font-display text-3xl font-semibold text-ink dark:text-night-ink">Top Tenants</h2>
            </div>
            <Link href="/tenants" className="hidden text-sm font-medium text-maroon hover:underline sm:block">
              View all tenants →
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredTenants.map((t) => (
              <TenantCard key={t.id} tenant={t} />
            ))}
          </div>
        </section>

        {/* Latest promotions */}
        <section className="section-divider bg-maroon-soft/40 py-16 dark:bg-white/[0.03]">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex items-end justify-between">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-maroon">Don't miss out</span>
                <h2 className="mt-2 font-display text-3xl font-semibold text-ink dark:text-night-ink">Latest Promotions</h2>
              </div>
              <Link href="/promotions" className="hidden text-sm font-medium text-maroon hover:underline sm:block">
                View all promotions →
              </Link>
            </div>

            {activePromotions.length === 0 ? (
              <p className="mt-6 text-sm text-ink-soft dark:text-night-ink/60">
                No active promotions right now — check back soon.
              </p>
            ) : (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {activePromotions.map((p) => (
                  <PromotionCard key={p.id} promotion={p} featured />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Upcoming events */}
        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-maroon">What's on</span>
              <h2 className="mt-2 font-display text-3xl font-semibold text-ink dark:text-night-ink">Upcoming Events</h2>
            </div>
            <Link href="/events" className="hidden text-sm font-medium text-maroon hover:underline sm:block">
              View all events →
            </Link>
          </div>

          {upcomingEvents.length === 0 ? (
            <p className="text-sm text-ink-soft dark:text-night-ink/60">
              No upcoming events right now — check back soon.
            </p>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {upcomingEvents.map((e) => (
                <EventCard key={e.id} event={e} />
              ))}
            </div>
          )}
        </section>

        {/* CTA band */}
        <section className="section-divider bg-maroon-dark py-16 text-center">
          <h2 className="font-display text-3xl font-semibold text-white">Ready to plan your visit?</h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-white/70">
            Browse every tenant, floor, and opening hour before you go.
          </p>
          <div className="mt-6 flex justify-center gap-4">
            <Link href="/tenants" className="rounded-full bg-white px-6 py-3 text-sm font-medium text-maroon-dark hover:bg-gold hover:text-ink">
              Explore Tenants
            </Link>
            <Link href="/events" className="rounded-full border border-white/30 px-6 py-3 text-sm font-medium text-white hover:border-white">
              View Events
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

// Fetch homepage data at build/request time from the backend API.
export async function getServerSideProps() {
  try {
    const [tenantsRes, eventsRes, promotionsRes] = await Promise.all([
      api.getTenants({ featured: 'true', limit: 4 }),
      api.getEvents({ upcoming: 'true' }),
      api.getPromotions({ active: 'true' }),
    ]);

    return {
      props: {
        featuredTenants: tenantsRes.data || [],
        upcomingEvents: (eventsRes || []).slice(0, 4),
        activePromotions: (promotionsRes || []).slice(0, 3),
      },
    };
  } catch {
    // Backend may not be running yet — fail gracefully with empty sections
    // instead of a hard crash, so the page always renders.
    return { props: { featuredTenants: [], upcomingEvents: [], activePromotions: [] } };
  }
}
