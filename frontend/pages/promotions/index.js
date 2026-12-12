import Head from 'next/head';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PromotionCard from '@/components/PromotionCard';
import { api } from '@/lib/api';

export default function PromotionsPage({ promotions }) {
  return (
    <>
      <Head><title>Promotions — MCP Mall</title></Head>
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-14">
        <span className="font-mono text-xs uppercase tracking-widest text-maroon">Don't miss out</span>
        <h1 className="mt-2 font-display text-4xl font-semibold text-ink dark:text-night-ink">All Promotions</h1>
        <p className="mt-2 max-w-lg text-sm text-ink-soft dark:text-night-ink/70">
          Browse promotions from MCP Mall and its tenants.
        </p>

        {promotions.length === 0 ? (
          <p className="mt-8 text-sm text-ink-soft">No promotions available right now.</p>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {promotions.map((promotion) => (
              <PromotionCard key={promotion.id} promotion={promotion} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}

export async function getServerSideProps() {
  try {
    const promotions = await api.getPromotions();
    return { props: { promotions: promotions || [] } };
  } catch {
    return { props: { promotions: [] } };
  }
}
