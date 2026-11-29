import { useEffect, useState } from 'react';
import Head from 'next/head';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import TenantCard from '@/components/TenantCard';
import SearchFilterBar from '@/components/SearchFilterBar';
import { api } from '@/lib/api';

export default function TenantsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [tenants, setTenants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ totalPages: 1 });
  const [loading, setLoading] = useState(true);

  // Load categories once
  useEffect(() => {
    api.getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  // Reset to page 1 whenever the search or category changes
  useEffect(() => { setPage(1); }, [search, category]);

  // Fetch tenants whenever filters/page change (debounced + guarded against stale responses)
  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const timeout = setTimeout(() => {
      api
        .getTenants({ search, category, page, limit: 12 })
        .then((res) => {
          if (cancelled) return;
          setTenants(res.data || []);
          setPagination(res.pagination || { totalPages: 1 });
        })
        .catch(() => {
          if (cancelled) return;
          setTenants([]);
          setPagination({ totalPages: 1 });
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [search, category, page]);

  return (
    <>
      <Head><title>Tenant Directory — MCP Mall</title></Head>
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-14">
        <span className="font-mono text-xs uppercase tracking-widest text-maroon">Directory</span>
        <h1 className="mt-2 font-display text-4xl font-semibold text-ink dark:text-night-ink">All Tenants</h1>
        <p className="mt-2 max-w-lg text-sm text-ink-soft dark:text-night-ink/70">
          Search by name or filter by category to find exactly what you're looking for.
        </p>

        <div className="mt-8">
          <SearchFilterBar
            search={search}
            onSearchChange={setSearch}
            categories={categories}
            activeCategory={category}
            onCategoryChange={setCategory}
          />
        </div>

        {loading ? (
          <p className="py-16 text-center text-sm text-ink-soft">Loading tenants…</p>
        ) : tenants.length === 0 ? (
          <p className="py-16 text-center text-sm text-ink-soft">
            No tenants match your search. Try a different keyword or category.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {tenants.map((t) => (
              <TenantCard key={t.id} tenant={t} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`h-9 w-9 rounded-full text-sm font-medium transition-colors duration-200
                  ${p === page ? 'bg-maroon text-white' : 'text-ink-soft hover:bg-maroon-soft dark:text-night-ink/70'}`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
