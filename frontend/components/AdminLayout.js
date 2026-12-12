import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

/**
 * Guards admin pages by reading the JWT and admin profile from localStorage.
 * Redirects unauthenticated visitors to `/admin/login`.
 */
export function useAdminAuth() {
  const router = useRouter();
  const [token, setToken] = useState(null);
  const [admin, setAdmin] = useState(null);

  useEffect(() => {
    const storedToken = window.localStorage.getItem('mcp-mall-token');
    if (!storedToken) {
      router.replace('/admin/login');
      return;
    }

    try {
      const storedAdmin = window.localStorage.getItem('mcp-mall-admin');
      setAdmin(storedAdmin ? JSON.parse(storedAdmin) : null);
    } catch {
      setAdmin(null);
    }
    setToken(storedToken);
  }, [router]);

  const logout = useCallback(() => {
    window.localStorage.removeItem('mcp-mall-token');
    window.localStorage.removeItem('mcp-mall-admin');
    router.push('/admin/login');
  }, [router]);

  return {
    token,
    admin,
    isSuperAdmin: admin?.role === 'super_admin',
    logout,
  };
}

/**
 * Formats an ISO/Date string into local `YYYY-MM-DDTHH:mm` for `<input type="datetime-local">`,
 * avoiding UTC timezone shift caused by slicing ISO strings directly.
 */
export function toLocalDatetimeInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function AdminNav({ onLogout }) {
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  useEffect(() => {
    try {
      const storedAdmin = window.localStorage.getItem('mcp-mall-admin');
      const parsed = storedAdmin ? JSON.parse(storedAdmin) : null;
      setIsSuperAdmin(parsed?.role === 'super_admin');
    } catch {
      setIsSuperAdmin(false);
    }
  }, []);

  return (
    <header className="border-b border-border bg-surface dark:border-white/10 dark:bg-night-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <p className="font-display font-semibold text-ink dark:text-night-ink">MCP Mall Admin</p>
        <nav className="flex items-center gap-6 text-sm">
          <Link href="/admin" className="text-ink-soft hover:text-maroon">Tenants</Link>
          <Link href="/admin/events" className="text-ink-soft hover:text-maroon">Events</Link>
          <Link href="/admin/promotions" className="text-ink-soft hover:text-maroon">Promotions</Link>
          {isSuperAdmin && (
            <Link href="/admin/login-history" className="text-ink-soft hover:text-maroon">Login History</Link>
          )}
          <Link href="/" className="text-ink-soft hover:text-maroon">View site</Link>
          <button type="button" onClick={onLogout} className="text-red-500 hover:underline">Log out</button>
        </nav>
      </div>
    </header>
  );
}

export function AdminField({ label, id, name, ...props }) {
  const inputId = id || name;
  return (
    <div>
      <label htmlFor={inputId} className="mb-1 block text-xs font-medium text-ink-soft">
        {label}
      </label>
      <input
        id={inputId}
        name={name}
        {...props}
        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm dark:border-white/10 dark:bg-night-surface dark:text-night-ink"
      />
    </div>
  );
}

export function AdminSelectField({ label, id, name, options, placeholder = 'Select…', ...props }) {
  const selectId = id || name;
  return (
    <div>
      <label htmlFor={selectId} className="mb-1 block text-xs font-medium text-ink-soft">
        {label}
      </label>
      <select
        id={selectId}
        name={name}
        {...props}
        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm dark:border-white/10 dark:bg-night-surface dark:text-night-ink"
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.name}
          </option>
        ))}
      </select>
    </div>
  );
}
