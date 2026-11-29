import Head from 'next/head';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import EventCard from '@/components/EventCard';
import PromotionCard from '@/components/PromotionCard';
import { api } from '@/lib/api';

export default function EventsPage({ events, promotions }) {
  return (
    <>
      <Head><title>Events & Promotions — MCP Mall</title></Head>
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-14">
        <span className="font-mono text-xs uppercase tracking-widest text-maroon">What's on</span>
        <h1 className="mt-2 font-display text-4xl font-semibold text-ink dark:text-night-ink">Events & Promotions</h1>
        <p className="mt-2 max-w-lg text-sm text-ink-soft dark:text-night-ink/70">
          Everything happening at MCP Mall this month — from tenant discounts to center-court events.
        </p>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-semibold text-ink dark:text-night-ink">Upcoming Events</h2>
          {events.length === 0 ? (
            <p className="mt-4 text-sm text-ink-soft">No upcoming events right now — check back soon.</p>
          ) : (
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {events.map((e) => <EventCard key={e.id} event={e} />)}
            </div>
          )}
        </section>

        <section className="mt-16">
          <h2 className="font-display text-2xl font-semibold text-ink dark:text-night-ink">Active Promotions</h2>
          {promotions.length === 0 ? (
            <p className="mt-4 text-sm text-ink-soft">No active promotions right now — check back soon.</p>
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {promotions.map((p) => <PromotionCard key={p.id} promotion={p} />)}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}

export async function getServerSideProps() {
  try {
    const [events, promotions] = await Promise.all([
      api.getEvents({ upcoming: 'true' }),
      api.getPromotions({ active: 'true' }),
    ]);
    return { props: { events: events || [], promotions: promotions || [] } };
  } catch {
    return { props: { events: [], promotions: [] } };
  }
}
