import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { api } from '@/lib/api';
import { AdminNav, useAdminAuth } from '@/components/AdminLayout';

function formatDateTime(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'medium',
  });
}

export default function AdminLoginHistory() {
  const router = useRouter();
  const { token, isSuperAdmin, logout } = useAdminAuth();
  const [lastLogin, setLastLogin] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getLoginHistory(token, 100);
      setLastLogin(data.lastLogin || null);
      setHistory(data.history || []);
    } catch (err) {
      setError(err.message || 'Failed to load login history.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) return;
    if (!isSuperAdmin) {
      router.replace('/admin');
      return;
    }
    loadHistory();
  }, [token, isSuperAdmin, router, loadHistory]);

  if (!token || !isSuperAdmin) return null;

  return (
    <>
      <Head><title>Login History — Admin</title></Head>
      <div className="min-h-screen bg-ivory dark:bg-night-bg">
        <AdminNav onLogout={logout} />

        <main className="mx-auto max-w-6xl px-6 py-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-semibold text-ink dark:text-night-ink">
                Login History
              </h1>
              <p className="mt-1 text-sm text-ink-soft dark:text-night-ink/60">
                Riwayat login admin terbaru untuk memantau siapa yang terakhir mengakses panel admin.
              </p>
            </div>
            <button
              type="button"
              onClick={loadHistory}
              disabled={loading}
              className="rounded-full bg-maroon px-5 py-2 text-sm font-medium text-white hover:bg-maroon-dark disabled:opacity-60"
            >
              {loading ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>

          {error && (
            <p className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-400">
              {error}
            </p>
          )}

          {/* Last login highlight card */}
          {lastLogin && (
            <section className="mt-6 rounded-xl2 border border-maroon/30 bg-surface p-6 dark:border-maroon/40 dark:bg-night-surface">
              <span className="font-mono text-xs uppercase tracking-widest text-maroon">
                Terakhir Login
              </span>
              <div className="mt-3 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
                <div>
                  <p className="text-xs text-ink-soft dark:text-night-ink/60">Admin</p>
                  <p className="mt-0.5 font-medium text-ink dark:text-night-ink">{lastLogin.admin_name}</p>
                </div>
                <div>
                  <p className="text-xs text-ink-soft dark:text-night-ink/60">Email</p>
                  <p className="mt-0.5 text-sm text-ink dark:text-night-ink">{lastLogin.admin_email}</p>
                </div>
                <div>
                  <p className="text-xs text-ink-soft dark:text-night-ink/60">Role</p>
                  <p className="mt-0.5 inline-block rounded-full bg-maroon/10 px-2.5 py-0.5 text-xs font-medium text-maroon">
                    {lastLogin.admin_role}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-ink-soft dark:text-night-ink/60">Waktu Login</p>
                  <p className="mt-0.5 text-sm text-ink dark:text-night-ink">
                    {formatDateTime(lastLogin.logged_in_at)}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-6 border-t border-border pt-3 text-xs text-ink-soft dark:border-white/10 dark:text-night-ink/60">
                <span>IP: <strong className="text-ink dark:text-night-ink">{lastLogin.ip_address || '-'}</strong></span>
                <span className="truncate max-w-2xl" title={lastLogin.user_agent || ''}>
                  Device: <strong className="text-ink dark:text-night-ink">{lastLogin.user_agent || '-'}</strong>
                </span>
              </div>
            </section>
          )}

          {/* Full history table */}
          <section className="mt-8 overflow-hidden rounded-xl2 border border-border bg-surface dark:border-white/10 dark:bg-night-surface">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-ivory/60 text-xs uppercase text-ink-soft dark:border-white/10 dark:bg-night-bg/40 dark:text-night-ink/60">
                  <tr>
                    <th className="px-4 py-3">Waktu Login</th>
                    <th className="px-4 py-3">Nama Admin</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">IP Address</th>
                    <th className="px-4 py-3">Device / Browser</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border dark:divide-white/10">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-ink-soft dark:text-night-ink/60">
                        Loading login history…
                      </td>
                    </tr>
                  ) : history.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-ink-soft dark:text-night-ink/60">
                        Belum ada riwayat login tercatat.
                      </td>
                    </tr>
                  ) : (
                    history.map((item, idx) => (
                      <tr key={item.id} className={idx === 0 ? 'bg-maroon/[0.03]' : ''}>
                        <td className="whitespace-nowrap px-4 py-3 text-ink dark:text-night-ink">
                          {formatDateTime(item.logged_in_at)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-medium text-ink dark:text-night-ink">
                          {item.admin_name}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-ink-soft dark:text-night-ink/70">
                          {item.admin_email}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <span className="rounded-full bg-maroon/10 px-2.5 py-0.5 text-xs font-medium text-maroon">
                            {item.admin_role}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-ink-soft dark:text-night-ink/70">
                          {item.ip_address || '-'}
                        </td>
                        <td
                          className="max-w-xs truncate px-4 py-3 text-xs text-ink-soft dark:text-night-ink/60"
                          title={item.user_agent || ''}
                        >
                          {item.user_agent || '-'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </>
  );
}
