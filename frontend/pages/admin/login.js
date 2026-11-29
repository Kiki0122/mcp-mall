import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { api } from '@/lib/api';

export default function AdminLogin() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { token, admin } = await api.login(form);
      window.localStorage.setItem('mcp-mall-token', token);
      window.localStorage.setItem('mcp-mall-admin', JSON.stringify(admin));
      router.push('/admin');
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head><title>Admin Login — MCP Mall</title></Head>
      <main className="flex min-h-screen items-center justify-center bg-ivory px-6 dark:bg-night-bg">
        <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-xl2 border border-border p-8 dark:border-white/10">
          <p className="font-display text-xl font-semibold text-ink dark:text-night-ink">
            MCP <span className="text-maroon">Mall</span> Admin
          </p>
          <p className="mt-1 text-sm text-ink-soft">Sign in to manage tenants and events.</p>

          <div className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="mb-1 block text-xs font-medium text-ink-soft">Email</label>
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm dark:border-white/10 dark:bg-night-surface dark:text-night-ink"
              />
            </div>
            <div>
              <label htmlFor="admin-password" className="mb-1 block text-xs font-medium text-ink-soft">Password</label>
              <input
                id="admin-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm dark:border-white/10 dark:bg-night-surface dark:text-night-ink"
              />
            </div>
          </div>

          {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-full bg-maroon px-6 py-3 text-sm font-medium text-white hover:bg-maroon-dark disabled:opacity-60"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </main>
    </>
  );
}
