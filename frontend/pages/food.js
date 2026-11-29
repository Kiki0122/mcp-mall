import Head from 'next/head';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import TenantCard from '@/components/TenantCard';
import { api } from '@/lib/api';

export default function FoodPage({ tenants }) {
  return (
    <>
      <Head><title>Food & Dining — MCP Mall</title></Head>
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-14">
        <span className="font-mono text-xs uppercase tracking-widest text-maroon">Hungry?</span>
        <h1 className="mt-2 font-display text-4xl font-semibold text-ink dark:text-night-ink">Food & Dining</h1>
        <p className="mt-2 max-w-lg text-sm text-ink-soft dark:text-night-ink/70">
          From quick bites to sit-down dinners — every restaurant and café at MCP Mall, with ratings and floor locations.
        </p>

        {tenants.length === 0 ? (
          <p className="mt-12 text-sm text-ink-soft">No food tenants found yet.</p>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {tenants.map((t) => <TenantCard key={t.id} tenant={t} />)}
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}

export async function getServerSideProps() {
  try {
    const res = await api.getTenants({ category: 'food', limit: 50 });
    return { props: { tenants: res.data || [] } };
  } catch {
    return { props: { tenants: [] } };
  }
}
